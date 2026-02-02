import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTenant } from "@/context/useTenant";

interface ThemedCardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

export function ThemedCard({ children, className, onClick }: ThemedCardProps) {
    const { branding } = useTenant();
    const layoutMode = branding?.ui_engine?.layout || 'default';

    // Lógica de estilos según el modo
    const isTerminal = layoutMode.includes('terminal');

    const baseStyles = isTerminal
        ? "bg-black border-2 border-green-500 rounded-none shadow-none text-green-400 font-mono" // Estilo Hacker
        : "bg-glass-panel backdrop-blur-dynamic border border-white/20 shadow-xl rounded-xl dark:border-white/10 dark:bg-black/40"; // Estilo Apple (usa las variables CSS)

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn("p-6 w-full transition-all duration-300", baseStyles, className)}
            onClick={onClick}
        >
            {children}
        </motion.div>
    );
}
