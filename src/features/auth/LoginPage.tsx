import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { supabase } from "@/lib/supabase"
import { Mail, Lock, Building2 } from "lucide-react"
import { motion, Variants } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useTenant } from "@/context/useTenant"

// Animation Variants
const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.2
        }
    }
}

const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: { type: "spring", stiffness: 300, damping: 24 }
    }
}

export function LoginPage() {
    const navigate = useNavigate()
    const { branding } = useTenant() // Connect to Dynamic Branding

    // Fallbacks if no tenant loaded yet
    const logoUrl = branding?.branding?.logoUrl
    const appTitle = branding?.branding?.appTitle || "Bit & Bite"

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password
            })
            if (signInError) throw signInError
            navigate("/dashboard")
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al iniciar sesión"
            setError(msg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
            {/* Dynamic Background with Gradient */}
            <div className="absolute inset-0 z-0 bg-gradient-to-br from-indigo-50 via-slate-100 to-blue-100 dark:from-slate-900 dark:to-slate-800" />

            {/* Abstract Shapes for Depth */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
                className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-[100px] z-0"
            />
            <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 150, repeat: Infinity, ease: "linear" }}
                className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-400/20 rounded-full blur-[100px] z-0"
            />

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="w-full max-w-md relative z-10"
            >
                {/* GLASSMORPHISM CARD */}
                <div className="backdrop-blur-xl bg-white/40 dark:bg-black/40 border border-white/40 shadow-2xl rounded-[var(--radius)] p-8 overflow-hidden relative">
                    {/* Glossy Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />

                    <form onSubmit={handleLogin} className="relative z-10 space-y-6">

                        {/* HEADER */}
                        <motion.div variants={itemVariants} className="text-center space-y-2 mb-8">
                            <motion.div
                                whileHover={{ scale: 1.1, rotate: 5 }}
                                className="w-16 h-16 mx-auto bg-white/80 rounded-2xl flex items-center justify-center shadow-lg mb-4"
                            >
                                {logoUrl ? (
                                    <img src={logoUrl} alt="Logo" className="w-10 h-10 object-contain" />
                                ) : (
                                    <Building2 className="w-8 h-8 text-primary" />
                                )}
                            </motion.div>
                            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                                {appTitle}
                            </h1>
                            <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
                                Iniciar Sesión Seguro
                            </p>
                        </motion.div>

                        {/* ERROR MSG */}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-bold text-center"
                            >
                                {error}
                            </motion.div>
                        )}

                        {/* INPUTS - Staggered */}
                        <div className="space-y-4">
                            <motion.div variants={itemVariants} className="space-y-2">
                                <Label className="text-xs font-bold uppercase text-slate-500 ml-1">Correo Electrónico</Label>
                                <div className="relative group">
                                    <Mail className="absolute left-3 top-2.5 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors duration-300" />
                                    <Input
                                        type="email"
                                        placeholder="doctor@bitandbite.com"
                                        className="pl-10 h-11 bg-white/50 border-white/50 focus:bg-white/90 focus:border-primary/50 transition-all duration-300 rounded-[calc(var(--radius)-4px)]"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="space-y-2">
                                <Label className="text-xs font-bold uppercase text-slate-500 ml-1">Contraseña</Label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors duration-300" />
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        className="pl-10 h-11 bg-white/50 border-white/50 focus:bg-white/90 focus:border-primary/50 transition-all duration-300 rounded-[calc(var(--radius)-4px)]"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </motion.div>
                        </div>

                        {/* SUBMIT BUTTON */}
                        <motion.div variants={itemVariants} className="pt-2">
                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full h-12 text-lg shadow-lg shadow-primary/30 relative overflow-hidden group"
                            >
                                <motion.span
                                    className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"
                                />
                                <span className="relative z-10">
                                    {loading ? "Verificando..." : "Acceder al Sistema"}
                                </span>
                            </Button>
                        </motion.div>

                        {/* FOOTER */}
                        <motion.div variants={itemVariants} className="text-center pt-4">
                            <Link to="/about" className="text-xs font-semibold text-slate-500 hover:text-primary transition-colors">
                                Powered by Bit & Bite Engine
                            </Link>
                        </motion.div>
                    </form>
                </div>
            </motion.div>
        </div>
    )
}
