"use client";

import { useRef, useCallback } from "react";
import { useSpring, useTransform, MotionValue } from "framer-motion";

interface MouseTiltReturn {
    ref: React.RefObject<HTMLDivElement | null>;
    rotateX: MotionValue<number>;
    rotateY: MotionValue<number>;
    onMouseMove: (e: React.MouseEvent) => void;
    onMouseLeave: () => void;
}

/**
 * 3D tilt effect that responds to mouse position.
 * Maps mouse offset from center to ±maxDeg rotateX/rotateY.
 * Uses Framer Motion springs for smooth physics-based animation.
 */
export function useMouseTilt(maxDeg: number = 4): MouseTiltReturn {
    const ref = useRef<HTMLDivElement>(null);

    const springConfig = { stiffness: 80, damping: 20 };
    const x = useSpring(0, springConfig);
    const y = useSpring(0, springConfig);

    // rotateX is driven by vertical mouse position (y offset)
    // rotateY is driven by horizontal mouse position (x offset)
    const rotateX = useTransform(y, [-0.5, 0.5], [maxDeg, -maxDeg]);
    const rotateY = useTransform(x, [-0.5, 0.5], [-maxDeg, maxDeg]);

    const onMouseMove = useCallback(
        (e: React.MouseEvent) => {
            if (!ref.current) return;
            const rect = ref.current.getBoundingClientRect();
            // Normalize to -0.5 to 0.5
            const normalizedX = (e.clientX - rect.left) / rect.width - 0.5;
            const normalizedY = (e.clientY - rect.top) / rect.height - 0.5;
            x.set(normalizedX);
            y.set(normalizedY);
        },
        [x, y]
    );

    const onMouseLeave = useCallback(() => {
        x.set(0);
        y.set(0);
    }, [x, y]);

    return { ref, rotateX, rotateY, onMouseMove, onMouseLeave };
}
