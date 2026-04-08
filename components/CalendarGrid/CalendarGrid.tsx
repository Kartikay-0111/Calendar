"use client";

import React, { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { isSameDay, isWithinInterval, isBefore, parseISO } from "date-fns";
import { useCalendarStore } from "@/store/useCalendarStore";
import { getMonthGrid, getRangeSegments } from "@/utils/dateUtils";
import { useDragSelection } from "@/hooks/useDragSelection";
import WeekdayHeader from "./WeekdayHeader";
import DayCell from "./DayCell";
import RangeHighlight from "./RangeHighlight";

const pageVariants = {
    enter: (dir: number) => ({
        rotateX: dir > 0 ? 15 : -15,
        opacity: 0,
        y: dir > 0 ? 10 : -10,
    }),
    center: {
        rotateX: 0,
        opacity: 1,
        y: 0,
    },
    exit: (dir: number) => ({
        rotateX: dir < 0 ? 15 : -15,
        opacity: 0,
        y: dir < 0 ? 10 : -10,
    }),
};

export default function CalendarGrid() {
    const {
        currentDate,
        monthDirection,
        selection,
        plans,
        accentColor,
    } = useCalendarStore();

    const { gridProps } = useDragSelection();

    // Generate the 42-day grid for current month
    const grid = useMemo(
        () => getMonthGrid(currentDate.year, currentDate.month),
        [currentDate.year, currentDate.month]
    );

    // Compute selection range (normalize start < end)
    const selRange = useMemo(() => {
        if (!selection.start || !selection.end) return null;
        const s = parseISO(selection.start);
        const e = parseISO(selection.end);
        return isBefore(s, e)
            ? { start: s, end: e }
            : { start: e, end: s };
    }, [selection.start, selection.end]);

    // Compute range segments for highlight band
    const segments = useMemo(() => {
        if (!selRange) return [];
        return getRangeSegments(selRange.start, selRange.end, grid);
    }, [selRange, grid]);

    // Determine selection state for a day
    const getSelectionState = (dateStr: string) => {
        if (!selRange) return null;
        const d = parseISO(dateStr);
        const isStart = isSameDay(d, selRange.start);
        const isEnd = isSameDay(d, selRange.end);
        if (isStart && isEnd) return "single" as const;
        if (isStart) return "start" as const;
        if (isEnd) return "end" as const;
        if (isWithinInterval(d, { start: selRange.start, end: selRange.end })) return "middle" as const;
        return null;
    };

    // Check if a day has saved plans
    const hasPlan = (dateStr: string) => {
        const d = parseISO(dateStr);
        return plans.some((p) => {
            const ps = parseISO(p.start);
            const pe = parseISO(p.end);
            return isWithinInterval(d, { start: ps, end: pe });
        });
    };

    const gridKey = `${currentDate.year}-${currentDate.month}`;

    return (
        <div
            className="flex-1 flex flex-col p-4 sm:p-6"
            role="grid"
            aria-label="Calendar grid"
        >
            <WeekdayHeader />

            <div className="flex-1 relative" style={{ perspective: "800px" }}>
                <AnimatePresence mode="wait" initial={false} custom={monthDirection}>
                    <motion.div
                        key={gridKey}
                        custom={monthDirection}
                        variants={pageVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                            duration: 0.28,
                            ease: [0.4, 0, 0.2, 1],
                        }}
                        className="calendar-grid grid grid-cols-7 relative"
                        style={{ transformStyle: "preserve-3d" }}
                        {...gridProps}
                    >
                        {/* Range highlight band (behind cells) */}
                        {selRange && (
                            <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
                                <RangeHighlight
                                    segments={segments}
                                    totalRows={6}
                                    startCol={segments[0]?.startCol ?? 0}
                                    endCol={segments[segments.length - 1]?.endCol ?? 0}
                                    isFirstRow={(seg) => seg.rowIndex === segments[0]?.rowIndex}
                                    isLastRow={(seg) => seg.rowIndex === segments[segments.length - 1]?.rowIndex}
                                />
                            </div>
                        )}

                        {grid.map((day, i) => (
                            <motion.div
                                key={day.dateStr}
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.008, duration: 0.15 }}
                                className="relative z-10"
                                role="gridcell"
                            >
                                <DayCell
                                    day={day}
                                    selectionState={day.isCurrentMonth ? getSelectionState(day.dateStr) : null}
                                    hasPlan={day.isCurrentMonth ? hasPlan(day.dateStr) : false}
                                />
                            </motion.div>
                        ))}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
