import { useState, useEffect, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabase"
import { useTenant } from "@/context/useTenant"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Building2, ShieldAlert, Plus, Eye, Save, LogOut } from "lucide-react"

// Types matching the 'tenants' table exactly
interface Tenant {
    id: string;
    name: string;
    slug: string;
    subscription_status: 'active' | 'past_due' | 'inactive';
    branding_config: any; // Raw JSON
    features_config: any; // Raw JSON
    created_at: string;
}

export function SuperAdminPage() {
    const { isSuperAdmin, isLoading: isAuthLoading, setTenantBySlug } = useTenant()
    const navigate = useNavigate()

    // Data State
    const [tenants, setTenants] = useState<Tenant[]>([])


    // Editing State
    const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null)
    const [isEditing, setIsEditing] = useState(false)
    const [rawBranding, setRawBranding] = useState("")
    const [rawFeatures, setRawFeatures] = useState("")

    // Creation State
    const [isCreating, setIsCreating] = useState(false)
    const [newTenantData, setNewTenantData] = useState({ name: '', slug: '' })

    // 1. Verify Access
    useEffect(() => {
        if (!isAuthLoading && !isSuperAdmin) {
            navigate("/") // Redirect unauthorized
        }
    }, [isSuperAdmin, isAuthLoading, navigate])

    // 2. Fetch Tenants
    const fetchTenants = useCallback(async () => {

        const { data, error } = await supabase
            .from('tenants')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            console.error(error)
            alert("Error cargando tenants: " + error.message)
        } else {
            setTenants(data as Tenant[])
        }

    }, [])

    useEffect(() => {
        if (isSuperAdmin) fetchTenants()
    }, [isSuperAdmin, fetchTenants])


    // Handlers
    const handleEditClick = (tenant: Tenant) => {
        setSelectedTenant(tenant)
        setRawBranding(JSON.stringify(tenant.branding_config || {}, null, 2))
        setRawFeatures(JSON.stringify(tenant.features_config || {}, null, 2))
        setIsEditing(true)
    }

    const handleSave = async () => {
        if (!selectedTenant) return

        try {
            const brandingJson = JSON.parse(rawBranding)
            const featuresJson = JSON.parse(rawFeatures)

            const { error } = await supabase
                .from('tenants')
                .update({
                    branding_config: brandingJson,
                    features_config: featuresJson
                })
                .eq('id', selectedTenant.id)

            if (error) throw error

            alert("✅ Configuración guardada correctamente")
            setIsEditing(false)
            fetchTenants()

        } catch (e: any) {
            alert(`Error de validación o guardado:\n${e.message}`)
        }
    }

    const handleCreate = async () => {
        if (!newTenantData.name || !newTenantData.slug) return alert("Faltan datos")

        const { error } = await supabase
            .from('tenants')
            .insert({
                name: newTenantData.name,
                slug: newTenantData.slug,
                branding_config: {
                    branding: { appTitle: newTenantData.name, logoUrl: null },
                    tokens: { palette: { primary: "#000000", secondary: "#333333" } }
                },
                features_config: {
                    module_appointments: true,
                    module_patients: true,
                    module_inventory: true,
                    module_admin: true,
                    module_whatsapp: true // Demo default
                }
            })

        if (error) {
            alert("Error: " + error.message)
        } else {
            alert("Tenant creado!")
            setIsCreating(false)
            setNewTenantData({ name: '', slug: '' })
            fetchTenants()
        }
    }

    const handleMasquerade = async (slug: string) => {
        if (confirm(`¿Entrar como ${slug}? La app se recargará con esta identidad.`)) {
            await setTenantBySlug(slug)
            navigate("/dashboard")
        }
    }

    const handleExitSession = () => {
        sessionStorage.removeItem('masquerade_tenant_slug')
        window.location.reload()
    }

    if (isAuthLoading) return <div className="p-8">Verificando...</div>
    if (!isSuperAdmin) return null

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex justify-between items-center bg-white p-6 rounded-lg shadow-sm border">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-2 text-slate-900">
                            <ShieldAlert className="h-8 w-8 text-indigo-600" />
                            GOD MODE
                        </h1>
                        <p className="text-muted-foreground mt-1">Gestión directa de base de datos (Tabla: `tenants`)</p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handleExitSession} className="border-red-200 hover:bg-red-50 text-red-600">
                            <LogOut className="h-4 w-4 mr-2" /> Salir de Masquerade
                        </Button>
                        <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setIsCreating(true)}>
                            <Plus className="h-4 w-4 mr-2" /> Nuevo Tenant
                        </Button>
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 gap-4">
                    {tenants.map(tenant => (
                        <Card key={tenant.id} className="p-6 flex flex-col md:flex-row justify-between gap-4 hover:shadow-md transition-all">
                            <div className="flex gap-4">
                                <div className="h-16 w-16 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                                    {tenant.branding_config?.branding?.logoUrl ? (
                                        <img src={tenant.branding_config.branding.logoUrl} className="h-10 w-10 object-contain" />
                                    ) : (
                                        <Building2 className="h-8 w-8 text-slate-400" />
                                    )}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-xl font-bold">{tenant.name}</h3>
                                        <Badge variant="outline" className="font-mono">{tenant.slug}</Badge>
                                        <Badge className={`${tenant.subscription_status === 'active' ? 'bg-green-600' : 'bg-red-600'}`}>
                                            {tenant.subscription_status}
                                        </Badge>
                                    </div>
                                    <div className="flex gap-2 mt-2">
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground bg-slate-100 px-2 py-1 rounded">
                                            <div className="w-3 h-3 rounded-full" style={{ background: tenant.branding_config?.tokens?.palette?.primary || '#000' }} />
                                            {tenant.branding_config?.tokens?.palette?.primary}
                                        </div>
                                        <div className="text-xs text-muted-foreground bg-slate-100 px-2 py-1 rounded font-mono">
                                            Features: {Object.keys(tenant.features_config || {}).filter(k => tenant.features_config[k]).length}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button variant="secondary" onClick={() => handleMasquerade(tenant.slug)}>
                                    <Eye className="h-4 w-4 mr-2" /> Login As
                                </Button>
                                <Button variant="outline" onClick={() => handleEditClick(tenant)}>
                                    Editar JSON
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>

            {/* RAW JSON EDITOR DIALOG */}
            <Dialog open={isEditing} onOpenChange={setIsEditing}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Editar Configuración: {selectedTenant?.name}</DialogTitle>
                        <DialogDescription>Edita los objetos JSON directamente. ¡Cuidado con la sintaxis!</DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-2 gap-6 py-4">
                        <div className="space-y-2">
                            <Label className="flex items-center justify-between">
                                branding_config (JSON)
                                <span className="text-xs text-muted-foreground">Colores, Logos, Títulos</span>
                            </Label>
                            <Textarea
                                className="font-mono text-xs h-[400px] bg-slate-50"
                                value={rawBranding}
                                onChange={e => setRawBranding(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="flex items-center justify-between">
                                features_config (JSON)
                                <span className="text-xs text-muted-foreground">Módulos Activos (true/false)</span>
                            </Label>
                            <Textarea
                                className="font-mono text-xs h-[400px] bg-slate-50"
                                value={rawFeatures}
                                onChange={e => setRawFeatures(e.target.value)}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancelar</Button>
                        <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700">
                            <Save className="h-4 w-4 mr-2" /> Guardar Cambios
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* CREATE DIALOG */}
            <Dialog open={isCreating} onOpenChange={setIsCreating}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Nuevo Tenant</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Nombre</Label>
                            <Input value={newTenantData.name} onChange={e => setNewTenantData({ ...newTenantData, name: e.target.value })} placeholder="Ej. Veterinaria X" />
                        </div>
                        <div className="space-y-2">
                            <Label>Slug (URL Identifier)</Label>
                            <Input value={newTenantData.slug} onChange={e => setNewTenantData({ ...newTenantData, slug: e.target.value })} placeholder="ej. hospital-x" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleCreate}>Crear</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
