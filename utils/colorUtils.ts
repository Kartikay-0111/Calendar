/**
 * Extract dominant color from an image URL using Canvas API.
 * Samples a 50×50 region from the center, averages RGB,
 * and adjusts for vibrancy.
 */
export async function extractDominantColor(
    imageUrl: string
): Promise<string> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    resolve("#2D6BE4");
                    return;
                }

                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                ctx.drawImage(img, 0, 0);

                // Sample 50×50 from center
                const cx = Math.floor(canvas.width / 2) - 25;
                const cy = Math.floor(canvas.height / 2) - 25;
                const sampleSize = 50;
                const imageData = ctx.getImageData(
                    Math.max(0, cx),
                    Math.max(0, cy),
                    Math.min(sampleSize, canvas.width),
                    Math.min(sampleSize, canvas.height)
                );

                let r = 0,
                    g = 0,
                    b = 0;
                const pixels = imageData.data;
                const count = pixels.length / 4;

                for (let i = 0; i < pixels.length; i += 4) {
                    r += pixels[i];
                    g += pixels[i + 1];
                    b += pixels[i + 2];
                }

                r = Math.round(r / count);
                g = Math.round(g / count);
                b = Math.round(b / count);

                // Convert to HSL and adjust for vibrancy
                const hsl = rgbToHsl(r, g, b);
                // Ensure saturation ≥ 50% and lightness 45-55%
                hsl.s = Math.max(hsl.s, 50);
                hsl.l = Math.min(Math.max(hsl.l, 45), 55);

                resolve(hslToHex(hsl.h, hsl.s, hsl.l));
            } catch {
                resolve("#2D6BE4");
            }
        };
        img.onerror = () => resolve("#2D6BE4");
        img.src = imageUrl;
    });
}

interface HSL {
    h: number;
    s: number;
    l: number;
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

        switch (max) {
            case r:
                h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
                break;
            case g:
                h = ((b - r) / d + 2) / 6;
                break;
            case b:
                h = ((r - g) / d + 4) / 6;
                break;
        }
    }

    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100),
    };
}

export function hslToHex(h: number, s: number, l: number): string {
    s /= 100;
    l /= 100;

    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color)
            .toString(16)
            .padStart(2, "0");
    };

    return `#${f(0)}${f(8)}${f(4)}`;
}

/**
 * Get a text color (white or dark) that contrasts with the given hex.
 */
export function getContrastColor(hex: string): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? "#1C1C1E" : "#FFFFFF";
}

/**
 * Brighten a hex color for dark mode accent use.
 */
export function brightenForDarkMode(hex: string): string {
    const hsl = rgbToHsl(
        parseInt(hex.slice(1, 3), 16),
        parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16)
    );
    hsl.l = Math.min(hsl.l + 15, 70);
    hsl.s = Math.min(hsl.s + 10, 90);
    return hslToHex(hsl.h, hsl.s, hsl.l);
}
