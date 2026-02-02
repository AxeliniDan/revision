import { ReactNode, useContext } from 'react';
import { TenantContext } from '@/context/TenantContextType';

interface FeatureGuardProps {
    feature: string;
    children: ReactNode;
    fallback?: ReactNode;
}

export function FeatureGuard({ feature, children, fallback = null }: FeatureGuardProps) {
    const context = useContext(TenantContext);

    if (!context || context.isLoading) {
        // Debatable: Should we show or hide while loading? 
        // Safer to hide to avoid flashing restricted content.
        return null;
    }

    if (context.checkFeature(feature)) {
        return <>{children}</>;
    }

    return <>{fallback}</>;
}
