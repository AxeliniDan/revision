import { useAuth } from "@/features/auth/useAuth"
import { Outlet, Link } from "react-router-dom"
import { SidebarNav } from "./SidebarNav"
import { Button } from "@/components/ui/button"
import { CommandPalette } from "@/components/common/CommandPalette"
import { VoiceMicButton } from "@/features/smart-consult/VoiceMicButton"
import { useTenant } from "@/context/useTenant"
import { User, LogOut, LayoutDashboard, Users, Stethoscope, ShoppingCart, TableProperties, ShieldAlert, Bug, Languages } from "lucide-react"
import { motion } from "framer-motion"
import * as Sentry from "@sentry/react"

function ErrorButton() {
    return (
        <Button
            variant="destructive"
            size="sm"
            className="w-full mb-2 bg-red-600 hover:bg-red-700 justify-start"
            onClick={() => {
                Sentry.logger.info('User triggered test error', { action: 'test_error_button_click' });
                Sentry.metrics.count('test_counter', 1);
                throw new Error('This is your first error!');
            }}
        >
            <Bug className="mr-2 h-4 w-4" />
            Test Error
        </Button>
    );
}

export function SidebarShell() {
    const { signOut, profile, user } = useAuth()
    const { branding, checkFeature, isSuperAdmin } = useTenant()

    // 1. Branding (Logo & Title)
    const logoUrl = branding?.branding?.logoUrl;
    const appTitle = branding?.branding?.appTitle || "Bit and Bite";

    const allMenuItems = [
        { id: 'appointments', title: "Agenda", href: "/dashboard", icon: LayoutDashboard, requiredFeature: 'module_appointments' },
        { id: 'patients', title: "Pacientes", href: "/patients", icon: Users, requiredFeature: 'module_patients' },
        { id: 'hospital', title: "Hospital", href: "/hospital", icon: Stethoscope, requiredFeature: 'module_hospital' },
        { id: 'pos', title: "Caja (POS)", href: "/pos", icon: ShoppingCart, requiredFeature: 'module_pos' },
        { id: 'inventory', title: "Inventario", href: "/inventory", icon: TableProperties, requiredFeature: 'module_inventory' },
        { id: 'translator', title: "Traductor", href: "/translator", icon: Languages, requiredFeature: 'module_translator' },
        { id: 'admin', title: "Admin", href: "/admin", icon: ShieldAlert, requiredFeature: 'module_admin' }
    ];

    const menuItems = allMenuItems.filter(item => {
        if (!item.requiredFeature) return true;
        // Check if feature is enabled in config
        // Note: Seed uses 'xray', 'inventory'. 
        // Check strict match.
        return checkFeature(item.requiredFeature);
    });

    const layoutMode = branding?.ui_engine?.layout || 'default';

    // --- REUSABLE SIDEBAR CONTENT (For Default & Floating) ---
    const SidebarContent = () => (
        <>
            <div className="h-16 flex items-center px-6 border-b border-border gap-3 shrink-0">
                {logoUrl ? (
                    <img src={logoUrl} alt="Logo" className="h-8 w-8 object-contain" />
                ) : (
                    <div className="h-8 w-8 bg-primary rounded-md flex items-center justify-center text-primary-foreground font-bold">
                        B
                    </div>
                )}
                <span className="font-bold text-lg tracking-tight text-foreground truncate">
                    {appTitle}
                </span>
            </div>

            <div className="flex-1 py-6 px-4 overflow-y-auto">
                <SidebarNav items={menuItems} />

                {isSuperAdmin && (
                    <div className="mt-8 pt-4 border-t border-dashed border-border">
                        <div className="px-2 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Sistema
                        </div>
                        <Button variant="ghost" className="w-full justify-start text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50" asChild>
                            <Link to="/super-admin">
                                <ShieldAlert className="mr-2 h-4 w-4" />
                                Super Admin
                            </Link>
                        </Button>
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-border shrink-0">
                <div className="flex items-center gap-3 mb-4 px-2">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex flex-col overflow-hidden">
                        <span className="text-sm font-medium truncate">{profile?.full_name}</span>
                        <span className="text-xs text-muted-foreground capitalize truncate">{profile?.role}</span>
                    </div>
                </div>

                <ErrorButton />

                <Button variant="outline" size="sm" onClick={signOut} className="w-full justify-start text-muted-foreground hover:text-foreground">
                    <LogOut className="mr-2 h-4 w-4" />
                    Cerrar Sesión
                </Button>
            </div>
        </>
    );

    // --- 1. TERMINAL MODE (Cyberpunk) ---
    if (layoutMode === 'terminal_topbar') {
        return (
            <div className="min-h-screen bg-black text-green-500 font-mono flex flex-col">
                <nav className="w-full border-b-2 border-green-500 p-3 flex justify-between items-center bg-black z-50 sticky top-0">
                    <div className="flex items-center gap-4">
                        <span className="font-bold text-lg">
                            &gt; {appTitle.toUpperCase()}_ROOT
                        </span>
                        <div className="hidden md:flex gap-4 ml-8">
                            {menuItems.map(item => (
                                <Link key={item.href} to={item.href} className="hover:bg-green-900 px-2 py-1 transition-colors">
                                    [CMD: {item.title.toUpperCase()}]
                                </Link>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-xs">USER: {user?.email}</span>
                        <button onClick={signOut} className="border border-green-500 px-2 py-1 text-xs hover:bg-green-500 hover:text-black transition-colors">
                            EXIT
                        </button>
                    </div>
                </nav>
                <main className="p-6 md:p-10 flex-1 relative">
                    {/* Matrix Rain or Grid effect comes from body[data-bg-pattern] */}
                    <div className="relative z-10">
                        <Outlet />
                    </div>
                </main>
                <CommandPalette />
                <VoiceMicButton />
            </div>
        );
    }

    // --- 2. DEFAULT / FLOATING MODE (New Standard) ---
    // If NOT terminal, we default to the "Floating Apple" style.
    return (
        <div className="h-screen w-full bg-slate-50 dark:bg-slate-900 p-4 flex gap-4 overflow-hidden relative font-sans text-foreground">
            <motion.aside
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="h-full w-64 flex flex-col rounded-2xl bg-white/60 dark:bg-black/50 backdrop-blur-xl border border-white/30 dark:border-white/10 shadow-2xl shrink-0"
            >
                <SidebarContent />
            </motion.aside>

            <main className="flex-1 flex flex-col min-w-0 rounded-2xl bg-white/40 dark:bg-black/30 backdrop-blur-lg shadow-inner border border-white/20 dark:border-white/5 relative overflow-hidden z-10 ml-0">
                <div className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-6">
                    <Outlet />
                </div>
            </main>
            <CommandPalette />
            <VoiceMicButton />
        </div>
    );
}
