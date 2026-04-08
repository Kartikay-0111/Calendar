"use client";

import { useCallback, useRef } from "react";
import { useCalendarStore } from "@/store/useCalendarStore";

/**
 * Drag-to-select hook for the calendar grid.
 * Attaches to the grid container and uses data-date attributes on DayCell.
 * Also supports touch (tap-tap selection for mobile).
 */
export function useDragSelection() {
    const { startDrag, updateDrag, endDrag, selection } = useCalendarStore();
    const isDraggingRef = useRef(false);

    const getDateFromEvent = (e: React.MouseEvent | React.TouchEvent): string | null => {
        const target = e.target as HTMLElement;
        const cell = target.closest("[data-date]") as HTMLElement | null;
        return cell?.dataset.date ?? null;
    };

    const handlePointerDown = useCallback(
        (e: React.MouseEvent) => {
            // Only left-click
            if (e.button !== 0) return;
            const dateStr = getDateFromEvent(e);
            if (!dateStr) return;
            e.preventDefault();
            isDraggingRef.current = true;
            startDrag(dateStr);
        },
        [startDrag]
    );

    const handlePointerMove = useCallback(
        (e: React.MouseEvent) => {
            if (!isDraggingRef.current) return;
            const dateStr = getDateFromEvent(e);
            if (!dateStr) return;
            updateDrag(dateStr);
        },
        [updateDrag]
    );

    const handlePointerUp = useCallback(() => {
        if (!isDraggingRef.current) return;
        isDraggingRef.current = false;
        endDrag();
    }, [endDrag]);

    // Touch support — tap-tap selection
    const handleTouchStart = useCallback(
        (e: React.TouchEvent) => {
            const dateStr = getDateFromEvent(e);
            if (!dateStr) return;

            // If no selection or we already have a completed selection, start new
            if (!selection.start || (selection.start && selection.end && !selection.isDragging)) {
                startDrag(dateStr);
                // Immediately end drag for tap mode
                setTimeout(() => endDrag(), 0);
            } else if (selection.start && selection.isDragging === false && !selection.end) {
                // Second tap — set end
                updateDrag(dateStr);
                endDrag();
            }
        },
        [selection, startDrag, updateDrag, endDrag]
    );

    const handleMouseLeave = useCallback(() => {
        if (isDraggingRef.current) {
            isDraggingRef.current = false;
            endDrag();
        }
    }, [endDrag]);

    return {
        gridProps: {
            onMouseDown: handlePointerDown,
            onMouseMove: handlePointerMove,
            onMouseUp: handlePointerUp,
            onMouseLeave: handleMouseLeave,
            onTouchStart: handleTouchStart,
        },
    };
}
