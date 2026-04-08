"use client";

import { useEffect, useState } from "react";
import { extractDominantColor } from "@/utils/colorUtils";

/**
 * Hook that extracts a dominant, vibrant color from an image URL.
 * Falls back to defaultColor if extraction fails.
 */
export function useDominantColor(
    imageUrl: string | undefined,
    defaultColor: string = "#2D6BE4"
): string {
    const [extractedColorByUrl, setExtractedColorByUrl] = useState<{
        url: string;
        color: string;
    } | null>(null);

    useEffect(() => {
        if (!imageUrl) return;

        let cancelled = false;

        extractDominantColor(imageUrl).then((extracted) => {
            if (!cancelled) {
                setExtractedColorByUrl({ url: imageUrl, color: extracted });
            }
        });

        return () => {
            cancelled = true;
        };
    }, [imageUrl]);

    if (!imageUrl) return defaultColor;
    if (extractedColorByUrl?.url === imageUrl) return extractedColorByUrl.color;
    return defaultColor;
}
