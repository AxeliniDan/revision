import { useState, useEffect } from "react";
import { Terminal } from "lucide-react";

export function CommandPrompt() {
    const [blink, setBlink] = useState(true);
    const [text, setText] = useState("");

    // Blinking Cursor Effect
    useEffect(() => {
        const interval = setInterval(() => setBlink(b => !b), 500);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex items-center bg-black border border-green-500/50 px-3 py-1.5 font-mono text-sm min-w-[300px] shadow-[0_0_10px_rgba(0,255,65,0.2)]">
            <Terminal className="h-4 w-4 text-green-500 mr-2" />
            <span className="text-green-500 mr-2">root@exoticos:~#</span>
            <input
                type="text"
                className="bg-transparent border-none outline-none text-green-400 flex-1 placeholder-green-800 focus:ring-0"
                placeholder="exec command..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                autoComplete="off"
                spellCheck="false"
            />
            <div className={`w-2 h-4 bg-green-500 ${blink ? 'opacity-100' : 'opacity-0'}`}></div>
        </div>
    );
}
