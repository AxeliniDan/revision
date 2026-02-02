import { Navigate } from "react-router-dom"
import { useTenant } from "@/context/useTenant"
import { useAuth } from "@/features/auth/useAuth"
import { SidebarShell } from "./SidebarShell"
import { TopbarShell } from "./TopbarShell"
import { RightbarShell } from "./RightbarShell"
import { SuspendedLockScreen } from "@/components/common/SuspendedLockScreen";
import { UpdateNotification } from "@/components/devops/UpdateNotification";

export function AppShell() {
    const { branding, isSuspended } = useTenant()
    const { user, loading } = useAuth()

    if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando...</div>

    if (!user) {
        return <Navigate to="/login" />
    }

    // SUSPENSION LOCK
    // If tenant is suspended, block access to everything else
    if (isSuspended) {
        return <SuspendedLockScreen />
    }

    // Layout Logic
    // Adapter: Support both old 'layout.mode' and new 'ui_engine.layout_id'
    const ui = (branding as any)?.ui_engine || (branding as any)?.layout || {};
    const layoutId = ui.layout_id || ui.mode || 'modern_sidebar';

    return (
        <>
            {layoutId === 'top_nav' || layoutId === 'retro_terminal' || layoutId === 'topbar' ? <TopbarShell /> :
                layoutId === 'rightbar' ? <RightbarShell /> :
                    <SidebarShell />}
            <UpdateNotification />
        </>
    )
}
