"use client";

import React from "react";
import { AnimatePresence } from "framer-motion";
import { isSameMonth, parseISO } from "date-fns";
import { useCalendarStore } from "@/store/useCalendarStore";
import PlanEntry from "./PlanEntry";

export default function PlansPanel() {
    const { plans, currentDate } = useCalendarStore();

    const monthPlans = plans.filter((plan) => {
        const ref = new Date(currentDate.year, currentDate.month, 1);
        return (
            isSameMonth(parseISO(plan.start), ref) ||
            isSameMonth(parseISO(plan.end), ref)
        );
    });

    return (
        <div
            className="plans-panel flex flex-col h-full overflow-y-auto"
            style={{ backgroundColor: "var(--color-panel-tint)" }}
        >
            {/* Header */}
            <div className="px-4 pt-4 pb-2">
                <h3
                    className="text-[11px] font-bold uppercase tracking-[0.2em]"
                    style={{
                        fontFamily: "var(--font-sans)",
                        color: "var(--color-text-faint)",
                    }}
                >
                    Notes
                </h3>
                <div
                    className="mt-2 h-px"
                    style={{ backgroundColor: "var(--color-border)" }}
                />
            </div>

            {/* Content */}
            <div className="flex-1 px-4 pb-4 relative">
                {monthPlans.length === 0 ? (
                    <div
                        className="bg-lined-notepad h-full min-h-[150px] rounded-sm"
                        style={{ backgroundSize: "100% 28px" }}
                    >
                        <p
                            className="text-xs pt-2.5 px-2 italic leading-relaxed"
                            style={{
                                color: "var(--color-text-faint)",
                                fontFamily: "var(--font-sans)",
                            }}
                        >
                            Select dates to add your plans and notes for this month...
                        </p>
                    </div>
                ) : (
                    <div className="space-y-1.5 pt-2">
                        <AnimatePresence mode="popLayout">
                            {monthPlans.map((plan) => (
                                <PlanEntry key={plan.id} plan={plan} />
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
}
