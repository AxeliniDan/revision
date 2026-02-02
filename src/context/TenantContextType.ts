import { createContext } from 'react';

export interface BrandingConfig {
    branding: {
        logoUrl: string | null;
        appTitle: string;
    };
    tokens: {
        palette: {
            primary: string;
            secondary: string;
            [key: string]: string;
        };
    };
    ui_engine?: {
        theme_name?: string;
        layout?: string;
        typography?: {
            font_family?: string;
            heading_weight?: string;
        };
        materials?: {
            surface_opacity?: number;
            backdrop_blur?: string;
            shadow_elevation?: string;
            border_radius_global?: string;
            border_light?: string;
        };
        motion?: {
            animation_type?: string;
            hover_effect?: string;
        };
        [key: string]: any;
    };
}

export interface FeaturesConfig {
    // Core
    module_patients: boolean;
    module_appointments: boolean;
    module_admin: boolean;
    module_onboarding: boolean;

    // Clínico
    module_hospital: boolean;
    module_xray: boolean;
    module_smart_consult: boolean;

    // Negocio
    module_inventory: boolean;
    module_pos: boolean;
    module_marketing: boolean;

    // Add-ons
    module_whatsapp: boolean;
    module_translator: boolean;
    module_legal: boolean;

    [key: string]: boolean | unknown;
}

export interface TenantContextType {
    tenant: { id: string; name: string; slug?: string } | null;
    branding: BrandingConfig | null;
    features: FeaturesConfig;
    isLoading: boolean;
    isSuspended: boolean;
    checkFeature: (feature: string) => boolean;
    isSuperAdmin: boolean;
    setTenantBySlug: (slug: string) => Promise<void>;
    exitMasquerade: () => Promise<void>;
}

export const TenantContext = createContext<TenantContextType | undefined>(undefined);
