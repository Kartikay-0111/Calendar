"use client";

import React from "react";
import { motion } from "framer-motion";
import { format, parseISO, isSameDay } from "date-fns";
import { Trash2, Pencil } from "lucide-react";
import { useCalendarStore, Plan } from "@/store/useCalendarStore";

interface PlanEntryProps {
    plan: Plan;
}

export default function PlanEntry({ plan }: PlanEntryProps) {
    const { deletePlan, setEditingPlanId, setHoveredPlanId } = useCalendarStore();

    const startDate = parseISO(plan.start);
    const endDate = parseISO(plan.end);

    const dateLabel = isSameDay(startDate, endDate)
        ? format(startDate, "MMM d")
        : startDate.getMonth() === endDate.getMonth()
            ? `${format(startDate, "MMM d")} – ${format(endDate, "d")}`
            : `${format(startDate, "MMM d")} – ${format(endDate, "MMM d")}`;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
            onMouseEnter={() => setHoveredPlanId(plan.id)}
            onMouseLeave={() => setHoveredPlanId(null)}
            className="group relative rounded-lg px-3 py-2.5 transition-colors hover:bg-[var(--color-panel-tint)]"
            style={{ borderLeft: `3px solid ${plan.color}` }}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                    <p
                        className="text-sm font-bold truncate"
                        style={{ color: "var(--color-text)" }}
                    >
                        {plan.label}
                    </p>
                    <p
                        className="text-xs mt-0.5"
                        style={{
                            color: "var(--color-text-muted)",
                            fontFamily: "var(--font-mono)",
                        }}
                    >
                        {dateLabel}
                    </p>
                    {plan.note && (
                        <p
                            className="text-xs mt-1 line-clamp-2"
                            style={{ color: "var(--color-text-faint)" }}
                        >
                            {plan.note}
                        </p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <button
                        onClick={() => setEditingPlanId(plan.id)}
                        className="p-1.5 rounded-md transition-colors hover:bg-[var(--color-border)]"
                        aria-label={`Edit ${plan.label}`}
                    >
                        <Pencil className="w-3.5 h-3.5" style={{ color: "var(--color-text-muted)" }} />
                    </button>
                    <button
                        onClick={() => deletePlan(plan.id)}
                        className="p-1.5 rounded-md transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
                        aria-label={`Delete ${plan.label}`}
                    >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
