export function hexToHsl(hex: string): string {
    // Remove hash if present
    hex = hex.replace(/^#/, '');

    // Parse r, g, b
    let r = 0, g = 0, b = 0;
    if (hex.length === 3) {
        r = parseInt("0x" + hex[0] + hex[0]);
        g = parseInt("0x" + hex[1] + hex[1]);
        b = parseInt("0x" + hex[2] + hex[2]);
    } else if (hex.length === 6) {
        r = parseInt("0x" + hex.substring(0, 2));
        g = parseInt("0x" + hex.substring(2, 4));
        b = parseInt("0x" + hex.substring(4, 6));
    }

    // Convert to fractions
    r /= 255;
    g /= 255;
    b /= 255;

    // Find Cmin, Cmax, Delta
    const cmin = Math.min(r, g, b),
        cmax = Math.max(r, g, b),
        delta = cmax - cmin;

    let h = 0, s = 0, l = 0;

    // Calculate Hue
    if (delta === 0) h = 0;
    else if (cmax === r) h = ((g - b) / delta) % 6;
    else if (cmax === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;

    h = Math.round(h * 60);
    if (h < 0) h += 360;

    // Calculate Lightness
    l = (cmax + cmin) / 2;

    // Calculate Saturation
    s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

    s = +(s * 100).toFixed(1);
    l = +(l * 100).toFixed(1);

    // Return in format "H S% L%" (Note: Tailwind variable format typically omits commas and % for alpha functions, but standard is spaces)
    // However, Shadcn/Tailwind convention in this project's index.css is "H S% L%" (without comma) or "H S L"
    // Checking index.css: 222.2 84% 4.9% 
    // So we return "H S% L%"
    return `${h} ${s}% ${l}%`;
}
