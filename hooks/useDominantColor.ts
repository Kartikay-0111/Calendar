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
    const [color, setColor] = useState(defaultColor);

    useEffect(() => {
        if (!imageUrl) {
            setColor(defaultColor);
            return;
        }

        let cancelled = false;

        extractDominantColor(imageUrl).then((extracted) => {
            if (!cancelled) {
                setColor(extracted);
            }
        });

        return () => {
            cancelled = true;
        };
    }, [imageUrl, defaultColor]);

    return color;
}
