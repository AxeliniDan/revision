import { useEffect, useState, ReactNode, useCallback } from 'react';
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/features/auth/useAuth"
import { hexToHsl } from '@/lib/colorUtils';
import { BrandingConfig, FeaturesConfig, TenantContext } from './TenantContextType';

// Default Fallback
const DEFAULT_BRANDING: BrandingConfig = {
    branding: { logoUrl: null, appTitle: 'Bit and Bite' },
    tokens: { palette: { primary: '#2563eb', secondary: '#64748b' } }
};

const DEFAULT_FEATURES: FeaturesConfig = {
    // Core (Default True)
    module_patients: true,
    module_appointments: true,
    module_admin: true,
    module_onboarding: true,

    // Others (Default False - Secure by default)
    module_hospital: false,
    module_xray: false,
    module_smart_consult: false,
    module_inventory: false,
    module_pos: false,
    module_marketing: false,
    module_whatsapp: false,
    module_translator: false,
    module_legal: false
};

export function TenantProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth()

    // State
    const [tenant, setTenant] = useState<{ id: string; name: string; slug?: string } | null>(null)
    const [branding, setBranding] = useState<BrandingConfig>(DEFAULT_BRANDING)
    const [features, setFeatures] = useState<FeaturesConfig>(DEFAULT_FEATURES)
    const [isSuspended, setIsSuspended] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSuperAdmin, setIsSuperAdmin] = useState(false)

    // Helper to inject implementation details
    const applyTheme = (config: any) => {
        const root = document.documentElement;

        // --- 0. ADAPTER: Handle both old 'layout' and new 'ui_engine' ---
        const ui = config.ui_engine || config.layout || {};
        const palette = config.tokens?.palette || {};
        const materials = ui.materials || {};
        const motion = ui.motion || {};

        // --- 1. COLORS (Advanced Polymorphism) ---
        if (palette.primary) root.style.setProperty('--primary', hexToHsl(palette.primary));
        if (palette.secondary) root.style.setProperty('--secondary', hexToHsl(palette.secondary));

        // Backgrounds
        if (palette.background) {
            root.style.setProperty('--background', hexToHsl(palette.background));
            root.style.setProperty('--card', hexToHsl(palette.surface || palette.background));
        }
        if (palette.text) {
            root.style.setProperty('--foreground', hexToHsl(palette.text));
            root.style.setProperty('--card-foreground', hexToHsl(palette.text));
        }

        // --- 2. DEEP POLYMORPHISM: MATERIALS (The Core Engine) ---
        // Defaults are handled in index.css, here we override if present.

        // CORNER RADIUS MAPPING
        let radiusValue = '0.5rem'; // Default (Apple/Moderate)
        if (ui.corner_style === 'sharp') radiusValue = '0px'; // Terminal
        else if (ui.corner_style === 'round') radiusValue = '1.5rem'; // Extra Round
        else if (materials.border_radius_global) radiusValue = materials.border_radius_global; // Explicit Override

        root.style.setProperty('--radius', radiusValue);

        // GLASSMOPHISM
        const opacity = materials.surface_opacity ?? 1;
        const blur = materials.backdrop_blur ?? '0px';
        root.style.setProperty('--glass-opacity', opacity.toString());
        root.style.setProperty('--glass-blur', blur);

        if (materials.shadow_elevation) root.style.setProperty('--glass-shadow', materials.shadow_elevation);
        if (materials.border_light) root.style.setProperty('--glass-border', materials.border_light);

        // --- 3. MOTION PHYSICS ---
        if (motion.animation_type === 'spring') {
            root.style.setProperty('--motion-ease', 'cubic-bezier(0.175, 0.885, 0.32, 1.275)'); // Spring-like
        } else if (motion.animation_type === 'linear') {
            root.style.setProperty('--motion-ease', 'linear');
        } else {
            root.style.setProperty('--motion-ease', 'ease-in-out');
        }

        // --- 4. LEGACY LAYOUT HANDLERS (Retro Terminal specific) ---
        if (ui.layout_id === 'retro_terminal') {
            const styleId = 'radical-overrides';
            let styleEl = document.getElementById(styleId);
            if (!styleEl) {
                styleEl = document.createElement('style');
                styleEl.id = styleId;
                document.head.appendChild(styleEl);
            }
            styleEl.innerHTML = `* { box-shadow: none !important; }`;
        } else {
            const existing = document.getElementById('radical-overrides');
            if (existing) existing.remove();
        }

        // --- 5. TYPOGRAPHY (Google Fonts) ---
        const typography = ui.typography || {};
        const fontFamily = typography.font_family || ui.font_family; // Support both structures

        if (fontFamily) {
            root.style.setProperty('--font-primary', fontFamily);

            const linkId = 'dynamic-font-loader';
            let link = document.getElementById(linkId) as HTMLLinkElement;
            if (!link) {
                link = document.createElement('link');
                link.id = linkId;
                link.rel = 'stylesheet';
                document.head.appendChild(link);
            }

            // Check if it's a known Google Font to load, otherwise assume system font string
            if (!fontFamily.includes('system') && !fontFamily.includes(',')) {
                link.href = `https://fonts.googleapis.com/css2?family=${fontFamily.replace(/ /g, '+')}:wght@400;600;700&display=swap`;
                root.style.setProperty('--font-sans', `"${fontFamily}", sans-serif`);
            } else {
                // It's a full stack string
                root.style.setProperty('--font-sans', fontFamily);
            }
            document.body.style.fontFamily = `var(--font-sans)`;
        }

        // --- 6. ADVANCED UI ENGINE (Cyberpunk / Patterns) ---
        if (ui.background_pattern) {
            root.setAttribute('data-bg-pattern', ui.background_pattern);
        } else {
            root.removeAttribute('data-bg-pattern');
        }

        if (ui.field_style) {
            root.setAttribute('data-field-style', ui.field_style);
        } else {
            root.removeAttribute('data-field-style');
        }

        // --- 6. BRANDING ---
        if (config.branding?.appTitle) document.title = config.branding.appTitle;
        if (config.branding?.logoUrl) {
            const link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
            if (link) link.href = config.branding.logoUrl;
        }
    };

    // 1. Fetch Tenant Logic
    const fetchTenant = async (tenantIdentifier: { id?: string; slug?: string }) => {
        setIsLoading(true);
        try {
            let query = supabase.from('tenants').select('*');

            if (tenantIdentifier.id) query = query.eq('id', tenantIdentifier.id);
            else if (tenantIdentifier.slug) query = query.eq('slug', tenantIdentifier.slug);
            else throw new Error("No identifier provided");

            const { data, error } = await query.single();

            if (error) throw error;
            if (data) {
                // Update State
                setTenant({ id: data.id, name: data.name, slug: data.slug });

                // Parse Configs (Supabase returns JSONB objects directly as JS objects)
                // We need to cast them carefully or default them
                const rawBranding = data.branding_config as unknown as BrandingConfig;
                const rawFeatures = data.features_config as unknown as FeaturesConfig;

                const mergedBranding = { ...DEFAULT_BRANDING, ...rawBranding };
                const mergedFeatures = { ...DEFAULT_FEATURES, ...rawFeatures };

                setBranding(mergedBranding);
                setFeatures(mergedFeatures);

                // Handle Suspension
                setIsSuspended(data.subscription_status === 'past_due' || data.subscription_status === 'inactive');

                // Apply Visuals
                applyTheme(mergedBranding);
            }
        } catch (err) {
            console.error("Error loading tenant:", err);
            // Determine if we need to clear state or keep defaults
        } finally {
            setIsLoading(false);
        }
    };

    // 2. Initial Load based on User Profile
    useEffect(() => {
        const loadUserProfile = async () => {
            if (!user) {
                // If no user, maybe we are in a public demo link?
                // Check simple query param ?demo=slug
                const params = new URLSearchParams(window.location.search);
                const demoSlug = params.get('demo');
                if (demoSlug) {
                    await fetchTenant({ slug: demoSlug });
                } else {
                    setIsLoading(false);
                }
                return;
            }

            // Check Masquerade first (SessionStorage)
            const storedSlug = sessionStorage.getItem('masquerade_tenant_slug');
            if (storedSlug) {
                console.log("Resuming Masquerade Session:", storedSlug);
                await fetchTenant({ slug: storedSlug });
                // We still check profile for Super Admin status, but tenant is set by masquerade
                const { data: profile } = await supabase.from('profiles').select('is_super_admin').eq('id', user.id).single();
                if (profile?.is_super_admin) setIsSuperAdmin(true);
                return;
            }

            // Normal Load
            const { data: profile } = await supabase
                .from('profiles')
                .select('clinic_id, is_super_admin')
                .eq('id', user.id)
                .single();

            if (profile) {
                if (profile.is_super_admin) setIsSuperAdmin(true);

                // Only load assigned clinic if NOT masquerading (checked above)
                if (profile.clinic_id) {
                    await fetchTenant({ id: profile.clinic_id });
                } else {
                    // No clinic assigned?
                    setIsLoading(false);
                }
            } else {
                setIsLoading(false);
            }
        };

        loadUserProfile();
    }, [user]);

    // 3. Expose method to switch tenant (For Demo/Login)
    const setTenantBySlug = async (slug: string) => {
        sessionStorage.setItem('masquerade_tenant_slug', slug);
        await fetchTenant({ slug });
    };

    const exitMasquerade = useCallback(async () => {
        sessionStorage.removeItem('masquerade_tenant_slug');
        window.location.reload(); // Hard reload to reset everything
    }, []);

    const checkFeature = useCallback((feature: string) => {
        // If masquerading, we strictly respect the tenant's features
        // even if user is super admin.
        return !!features[feature];
    }, [features]);

    return (
        <TenantContext.Provider value={{
            tenant,
            branding,
            features,
            isLoading,
            isSuspended,
            checkFeature,
            isSuperAdmin,
            setTenantBySlug,
            exitMasquerade
        }}>
            {children}
        </TenantContext.Provider>
    )
}


