"use client";

import React from "react";
import { useCalendarStore } from "@/store/useCalendarStore";

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export default function WeekdayHeader() {
    const { accentColor } = useCalendarStore();

    return (
        <div className="grid grid-cols-7 mb-2" role="row">
            {WEEKDAYS.map((day, i) => {
                const isWeekend = i >= 5;
                return (
                    <div
                        key={day}
                        className="text-center text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] py-2"
                        style={{
                            fontFamily: "var(--font-sans)",
                            color: isWeekend ? accentColor : "var(--color-text-muted)",
                            opacity: isWeekend ? 0.7 : 1,
                        }}
                        role="columnheader"
                    >
                        {day}
                    </div>
                );
            })}
        </div>
    );
}
