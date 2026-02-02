import { useAuth } from "@/features/auth/useAuth"

import { Outlet, Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { CommandPalette } from "@/components/common/CommandPalette"
import { VoiceMicButton } from "@/features/smart-consult/VoiceMicButton"
import { useTenant } from "@/context/useTenant"
import { CommandPrompt } from "@/components/ui/polymorphic/CommandPrompt"

export function TopbarShell() {
    const { signOut, profile } = useAuth()
    const { branding, checkFeature } = useTenant()

    // 1. Branding
    const logoUrl = branding?.branding?.logoUrl;
    const appTitle = branding?.branding?.appTitle || "Bit and Bite";

    // UI Engine Config
    const ui = (branding as any)?.ui_engine || {};
    const searchComponent = ui.components?.search === 'cli_prompt' ? 'cli_prompt' : 'standard';

    // 2. Navigation Items (Static Definition + Visibility Check)
    const allMenuItems = [
        { id: 'appointments', title: "Agenda", href: "/dashboard", requiredFeature: 'module_appointments' },
        { id: 'patients', title: "Pacientes", href: "/patients" },
        { id: 'hospital', title: "Hospital", href: "/hospital", requiredFeature: 'xray' },
        { id: 'pos', title: "Caja (POS)", href: "/pos" },
        { id: 'inventory', title: "Inventario", href: "/inventory", requiredFeature: 'inventory' },
        { id: 'translator', title: "Traductor", href: "/translator" },
        { id: 'admin', title: "Admin", href: "/admin", requiredFeature: 'module_admin' }
    ];

    const menuItems = allMenuItems.filter(item => {
        if (!item.requiredFeature) return true;
        return checkFeature(item.requiredFeature);
    });

    return (
        <div className="min-h-screen flex flex-col bg-gray-50/50">
            {/* Top Navigation Bar - Centered Content */}
            <header className="bg-white border-b sticky top-0 z-40 shadow-sm backdrop-blur-xl bg-white/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

                    {/* Brand */}
                    <div className="flex items-center gap-8">
                        {logoUrl ? (
                            <img src={logoUrl} alt="Logo" className="h-8 object-contain" />
                        ) : (
                            <div className="font-bold text-xl text-primary tracking-tight">{appTitle}</div>
                        )}

                        {/* Desktop Nav - Centered/Next to logo */}
                        <nav className="hidden md:flex items-center gap-2">
                            {menuItems.map((item) => {
                                const baseClass = "px-3 py-2 text-sm font-medium rounded-full transition-all hover:bg-primary/10 hover:text-primary text-gray-600"
                                return (
                                    <Link key={item.id} to={item.href} className={`${baseClass} capitalize`}>
                                        {item.title}
                                    </Link>
                                )
                            })}
                        </nav>
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center gap-4">

                        {/* Polymorphic Search */}
                        {searchComponent === 'cli_prompt' ? (
                            <CommandPrompt />
                        ) : (
                            <div className="hidden md:flex relative items-center text-sm text-muted-foreground bg-gray-100/50 px-3 py-1.5 rounded-full border cursor-pointer hover:bg-gray-200/50 transition-colors" onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}>
                                <span className="mr-2">Buscar...</span>
                                <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-white px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                                    <span className="text-xs">⌘</span>K
                                </kbd>
                            </div>
                        )}

                        <div className="w-px h-6 bg-gray-200 mx-1"></div>

                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-medium text-gray-900 leading-none">{profile?.full_name || "Usuario"}</p>
                                <p className="text-xs text-gray-500">{profile?.role}</p>
                            </div>
                            <Button variant="ghost" size="sm" onClick={signOut} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                                Salir
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content - Centered */}
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <Outlet />
            </main>

            <CommandPalette />
            <VoiceMicButton />
        </div>
    )
}
