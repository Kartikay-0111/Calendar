"use client";

import React from "react";
import { format } from "date-fns";
import holidays from "@/data/holidays";
import { useCalendarStore } from "@/store/useCalendarStore";
import { getContrastColor } from "@/utils/colorUtils";
import type { DayInfo } from "@/utils/dateUtils";

interface DayCellProps {
    day: DayInfo;
    selectionState: "start" | "end" | "middle" | "single" | null;
    hasPlan: boolean;
}

export default function DayCell({ day, selectionState, hasPlan }: DayCellProps) {
    const { accentColor } = useCalendarStore();
    const holiday = holidays[day.dateStr];
    const dayNumber = format(day.date, "d");

    const isSelected = selectionState === "start" || selectionState === "end" || selectionState === "single";

    return (
        <div
            data-date={day.isCurrentMonth ? day.dateStr : undefined}
            className={`
        relative flex flex-col items-center justify-center
        w-[40px] h-[40px] sm:w-[44px] sm:h-[44px]
        mx-auto cursor-crosshair transition-transform duration-150
        ${day.isCurrentMonth ? "hover:-translate-y-[1px]" : "pointer-events-none"}
      `}
            style={{
                opacity: day.isCurrentMonth ? 1 : 0.25,
            }}
            title={holiday || undefined}
        >
            {/* Today ring */}
            {day.isToday && !isSelected && (
                <div
                    className="absolute inset-1 rounded-full border"
                    style={{ borderColor: accentColor, opacity: 0.6 }}
                />
            )}

            {/* Selected circle for start/end */}
            {isSelected && (
                <div
                    className="absolute inset-1 rounded-full"
                    style={{ backgroundColor: accentColor }}
                />
            )}

            {/* Hover tint */}
            {day.isCurrentMonth && !isSelected && (
                <div
                    className="absolute inset-1 rounded-full opacity-0 hover:opacity-100 transition-opacity duration-150"
                    style={{ backgroundColor: "var(--color-panel-tint)" }}
                />
            )}

            {/* Day number */}
            <span
                className="relative z-10 text-xs sm:text-sm font-medium leading-none"
                style={{
                    fontFamily: "var(--font-mono)",
                    color: isSelected
                        ? getContrastColor(accentColor)
                        : selectionState === "middle"
                            ? "var(--color-text)"
                            : day.isWeekend
                                ? accentColor
                                : "var(--color-text)",
                }}
            >
                {dayNumber}
            </span>

            {/* Holiday dot */}
            {holiday && (
                <div
                    className="absolute bottom-0.5 w-1 h-1 rounded-full"
                    style={{ backgroundColor: accentColor }}
                />
            )}

            {/* Plan indicator bar */}
            {hasPlan && !holiday && (
                <div
                    className="absolute bottom-0.5 w-3 h-0.5 rounded-full"
                    style={{ backgroundColor: accentColor, opacity: 0.5 }}
                />
            )}
        </div>
    );
}
