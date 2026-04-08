"use client";

import { useCallback, useRef, useState } from "react";
import { useCalendarStore } from "@/store/useCalendarStore";

/**
 * usePageFlip — drag-to-flip gesture for month navigation.
 * 
 * The user drags from the bottom-right corner of the calendar page upward/left
 * to flip to the next month, or from the bottom-left to flip to the previous month.
 * 
 * Returns:
 * - dragHandlers: onMouseDown/Move/Up/Leave + onTouchStart/Move/End
 * - flipProgress: 0..1 (how far the page is curled)
 * - flipDirection: "next" | "prev" | null
 * - isFlipping: whether a flip animation is in progress
 * - cornerHover: "left" | "right" | null
 */
export function usePageFlip() {
    const { goToNextMonth, goToPrevMonth } = useCalendarStore();

    const [flipProgress, setFlipProgress] = useState(0);
    const [flipDirection, setFlipDirection] = useState<"next" | "prev" | null>(null);
    const [isFlipping, setIsFlipping] = useState(false);
    const [cornerHover, setCornerHover] = useState<"left" | "right" | null>(null);

    const containerRef = useRef<HTMLDivElement>(null);
    const dragStartRef = useRef<{ x: number; y: number } | null>(null);
    const isDraggingRef = useRef(false);

    const FLIP_THRESHOLD = 0.35; // 35% of width = commit to flip

    const getRelativePos = (clientX: number, clientY: number) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return { x: 0, y: 0, width: rect?.width ?? 1 };
        return {
            x: clientX - rect.left,
            y: clientY - rect.top,
            width: rect.width,
        };
    };

    const handleDragStart = useCallback((clientX: number, clientY: number) => {
        const { x, y, width } = getRelativePos(clientX, clientY);
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;

        const isBottomStrip = y > rect.height * 0.6;
        const isRightEdge = x > width * 0.75;
        const isLeftEdge = x < width * 0.25;

        if (isBottomStrip && (isRightEdge || isLeftEdge)) {
            isDraggingRef.current = true;
            dragStartRef.current = { x: clientX, y: clientY };
            setFlipDirection(isRightEdge ? "next" : "prev");
            setFlipProgress(0);
        }
    }, []);

    const handleDragMove = useCallback((clientX: number, clientY: number) => {
        if (!isDraggingRef.current || !dragStartRef.current) return;

        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;

        const dx = dragStartRef.current.x - clientX;
        const dy = dragStartRef.current.y - clientY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const progress = Math.min(distance / (rect.width * 0.5), 1);

        setFlipProgress(progress);
    }, []);

    const handleDragEnd = useCallback(() => {
        if (!isDraggingRef.current) return;
        isDraggingRef.current = false;

        if (flipProgress >= FLIP_THRESHOLD && flipDirection) {
            // Commit the flip
            setIsFlipping(true);
            setFlipProgress(1);

            setTimeout(() => {
                if (flipDirection === "next") goToNextMonth();
                else goToPrevMonth();

                setFlipProgress(0);
                setFlipDirection(null);
                setIsFlipping(false);
            }, 400);
        } else {
            // Snap back
            setFlipProgress(0);
            setFlipDirection(null);
        }

        dragStartRef.current = null;
    }, [flipProgress, flipDirection, goToNextMonth, goToPrevMonth]);

    // Track corner hover for visual peeling hint
    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        if (isDraggingRef.current) {
            handleDragMove(e.clientX, e.clientY);
            return;
        }

        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const isBottom = y > rect.height * 0.7;
        const isRight = x > rect.width * 0.8;
        const isLeft = x < rect.width * 0.2;

        if (isBottom && isRight) setCornerHover("right");
        else if (isBottom && isLeft) setCornerHover("left");
        else setCornerHover(null);
    }, [handleDragMove]);

    const dragHandlers = {
        onMouseDown: (e: React.MouseEvent) => {
            if (e.button !== 0) return;
            handleDragStart(e.clientX, e.clientY);
        },
        onMouseMove: handleMouseMove,
        onMouseUp: handleDragEnd,
        onMouseLeave: () => {
            handleDragEnd();
            setCornerHover(null);
        },
        onTouchStart: (e: React.TouchEvent) => {
            const t = e.touches[0];
            handleDragStart(t.clientX, t.clientY);
        },
        onTouchMove: (e: React.TouchEvent) => {
            const t = e.touches[0];
            handleDragMove(t.clientX, t.clientY);
        },
        onTouchEnd: handleDragEnd,
    };

    return {
        containerRef,
        dragHandlers,
        flipProgress,
        flipDirection,
        isFlipping,
        cornerHover,
    };
}
