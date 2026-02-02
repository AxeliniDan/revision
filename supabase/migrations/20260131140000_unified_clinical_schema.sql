-- MIGRATION: Unified Clinical & Inventory Schema (PIMS 2026)
-- DESCRIPTION: Implements clinical_visits, treatment_items, and inventory_ledger with automation triggers.

-- ==============================================================================
-- 1. CLINICAL VISITS (The "Container")
-- ==============================================================================
CREATE TABLE clinical_visits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID REFERENCES clinics(id) NOT NULL,
  patient_id UUID REFERENCES patients(id) NOT NULL,
  
  -- Workflow Status
  status TEXT CHECK (status IN ('checked_in', 'in_consultation', 'invoiced', 'discharged', 'cancelled')) DEFAULT 'checked_in',
  
  -- SOAP Structure
  -- We keep specific columns for high-level searching/reporting, but a JSONB 'body' could be used for advanced fields
  subjective TEXT,
  objective_vitals JSONB DEFAULT '{}'::jsonb, -- { "weight": 25.5, "temp": 38.5, "hr": 120, "rr": 30, "mm": "pink" }
  assessment TEXT, -- Diagnosis summary or primary complaint
  plan_narrative TEXT, -- Free text plan instructions for owner
  
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 2. INVENTORY LEDGER (The "Immutable History")
-- ==============================================================================
-- Must be created before treatment_items to satisfy foreign keys if we linked them, 
-- though strict foreign key from ledger to treatment might be recursive. 
-- We'll link via Reference ID to be generic.

CREATE TABLE inventory_ledger (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID REFERENCES clinics(id) NOT NULL,
  
  -- Product Details
  product_id UUID REFERENCES inventory_products(id) NOT NULL, 
  batch_id UUID REFERENCES inventory_batches(id), -- Optional, but recommended for exact tracking
  
  -- Transaction Details
  change_qty NUMERIC(10,3) NOT NULL, -- Negative for usage, Positive for purchase
  balance_after NUMERIC(10,3) NOT NULL, -- Snapshot of balance after this movement
  
  -- Audit Context
  reason TEXT CHECK (reason IN ('clinical_usage', 'purchase_stock', 'adjustment_found', 'adjustment_lost', 'waste', 'expired', 'return', 'initial_count')),
  reference_type TEXT CHECK (reference_type IN ('treatment_item', 'purchase_order', 'manual_adjustment')),
  reference_id UUID, -- UUID of the source entity
  
  performed_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 3. TREATMENT ITEMS (The "Source of Truth")
-- ==============================================================================
CREATE TABLE treatment_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID REFERENCES clinics(id) NOT NULL,
  visit_id UUID REFERENCES clinical_visits(id) ON DELETE CASCADE,
  
  -- Item Classification
  item_type TEXT CHECK (item_type IN ('service', 'medication', 'vaccine', 'lab', 'inventory', 'bundle')) NOT NULL,
  product_id UUID REFERENCES inventory_products(id), -- Nullable if it's purely a service
  name TEXT NOT NULL, -- Snapshot of name in case product is deleted
  
  -- Inventory & Billing Data
  quantity NUMERIC(10,3) NOT NULL DEFAULT 1,
  batch_id UUID REFERENCES inventory_batches(id), -- Critical for expiration tracking
  
  unit_price_snapshot NUMERIC(10,2) NOT NULL, -- Price at moment of usage
  total_price_snapshot NUMERIC(10,2) NOT NULL,
  
  -- Clinical Context
  notes TEXT, -- "Applied on right leg", "IV Slow push"
  dispensed_by UUID REFERENCES auth.users(id),
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 4. RLS POLICIES
-- ==============================================================================
ALTER TABLE clinical_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE treatment_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View clinic visits" ON clinical_visits FOR ALL USING (clinic_id = get_my_clinic_id());
CREATE POLICY "View clinic ledger" ON inventory_ledger FOR ALL USING (clinic_id = get_my_clinic_id());
CREATE POLICY "View clinic treatments" ON treatment_items FOR ALL USING (clinic_id = get_my_clinic_id());

-- ==============================================================================
-- 5. AUTOMATION TRIGGERS ("THE MAGIC")
-- ==============================================================================

CREATE OR REPLACE FUNCTION handle_treatment_item_insert()
RETURNS TRIGGER AS $$
DECLARE
  current_stock NUMERIC;
  new_stock NUMERIC;
BEGIN
  -- Only process if it's an inventory-linked item and has a product_id
  IF NEW.product_id IS NOT NULL AND NEW.item_type IN ('medication', 'vaccine', 'inventory') THEN
    
    -- 1. Get current stock (Total or Batch specific?)
    -- Ideally we lock the batch row for update to prevent race conditions
    IF NEW.batch_id IS NOT NULL THEN
       SELECT current_qty INTO current_stock FROM inventory_batches WHERE id = NEW.batch_id FOR UPDATE;
       
       -- Fail if batch not found? Or just warn? Let's assume valid batch required if provided.
       IF NOT FOUND THEN
          RAISE EXCEPTION 'Batch % not found for product %', NEW.batch_id, NEW.product_id;
       END IF;

       -- Calculate new stock
       new_stock := current_stock - NEW.quantity;

       -- 2. Update Batch Quantity
       UPDATE inventory_batches 
       SET current_qty = new_stock 
       WHERE id = NEW.batch_id;
       
    ELSE
       -- If no batch specified, we might deduct from a "default" batch or just error out for now
       -- For PIMS Post-Modern rigorousness, we should require batches for meds/vaccines.
       -- But for generic inventory, maybe just product level? 
       -- Let's skip batch update if null, but still log to ledger implies we need to track it somewhere.
       -- For now, proceed only with Ledger entry if batch logic fits, or assume inventory_products has a total_stock field too?
       -- Assuming inventory_batches is the source of truth for quantity.
       RAISE NOTICE 'No batch_id provided for inventory item %, skipping batch deduction', NEW.id;
       current_stock := 0; -- Placeholder
       new_stock := 0 - NEW.quantity;
    END IF;

    -- 3. Insert into Ledger
    INSERT INTO inventory_ledger (
      clinic_id,
      product_id,
      batch_id,
      change_qty,
      balance_after,
      reason,
      reference_type,
      reference_id,
      performed_by
    ) VALUES (
      NEW.clinic_id,
      NEW.product_id,
      NEW.batch_id,
      -NEW.quantity, -- Negative because it's usage
      new_stock,
      'clinical_usage',
      'treatment_item',
      NEW.id,
      NEW.dispensed_by
    );

  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bind Trigger
DROP TRIGGER IF EXISTS trg_treatment_inventory_deduction ON treatment_items;
CREATE TRIGGER trg_treatment_inventory_deduction
AFTER INSERT ON treatment_items
FOR EACH ROW
EXECUTE FUNCTION handle_treatment_item_insert();
