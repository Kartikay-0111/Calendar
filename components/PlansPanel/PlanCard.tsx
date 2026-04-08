"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check } from "lucide-react";
import { parseISO, isBefore } from "date-fns";
import { useCalendarStore } from "@/store/useCalendarStore";
import { formatRangeLabel } from "@/utils/dateUtils";

const COLOR_SWATCHES = [
    "#2D6BE4", // Blue
    "#E84855", // Red
    "#10B981", // Emerald
    "#F59E0B", // Amber
    "#8B5CF6", // Violet
    "#EC4899", // Pink
];

export default function PlanCard() {
    const {
        selection,
        clearSelection,
        addPlan,
        accentColor,
        currentDate,
    } = useCalendarStore();

    const [label, setLabel] = useState("");
    const [note, setNote] = useState("");
    const [selectedColor, setSelectedColor] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const isOpen =
        !!selection.start && !!selection.end && !selection.isDragging;

    // Focus input when panel opens
    useEffect(() => {
        if (isOpen) {
            const t = setTimeout(() => inputRef.current?.focus(), 300);
            return () => clearTimeout(t);
        }
    }, [isOpen]);

    const color = selectedColor ?? accentColor;

    // Escape key cancels
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) clearSelection();
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [isOpen, clearSelection]);

    const handleSave = () => {
        if (!label.trim() || !selection.start || !selection.end) return;

        let start = selection.start;
        let end = selection.end;
        if (isBefore(parseISO(end), parseISO(start))) {
            [start, end] = [end, start];
        }

        const monthKey = `${currentDate.year}-${String(currentDate.month + 1).padStart(2, "0")}`;

        addPlan({
            start,
            end,
            label: label.trim(),
            note: note.trim(),
            color,
            monthKey,
        });

        setLabel("");
        setNote("");
    };

    const rangeLabel =
        selection.start && selection.end
            ? (() => {
                let s = parseISO(selection.start);
                let e = parseISO(selection.end);
                if (isBefore(e, s)) [s, e] = [e, s];
                return formatRangeLabel(s, e);
            })()
            : "";

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop (mobile) */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={clearSelection}
                        className="fixed inset-0 bg-black/20 backdrop-blur-[2px] z-40 lg:hidden"
                    />

                    {/* Panel */}
                    <motion.div
                        initial={{ y: "100%", opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: "100%", opacity: 0 }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed bottom-0 left-0 right-0 lg:absolute lg:bottom-auto lg:top-0 lg:left-auto lg:right-0 lg:w-80 lg:h-full z-50 flex flex-col rounded-t-2xl lg:rounded-none shadow-2xl"
                        style={{
                            backgroundColor: "var(--color-paper)",
                            borderTop: `3px solid ${color}`,
                        }}
                    >
                        <div className="p-5 flex flex-col h-full max-h-[70vh] lg:max-h-full overflow-y-auto">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-4">
                                <h3
                                    className="text-base font-bold"
                                    style={{
                                        fontFamily: "var(--font-sans)",
                                        color: "var(--color-text)",
                                    }}
                                >
                                    Create Plan
                                </h3>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        clearSelection();
                                    }}
                                    className="p-1.5 rounded-full transition-colors cursor-pointer hover:bg-[var(--color-border)] group"
                                    aria-label="Cancel"
                                >
                                    <X className="w-5 h-5 transition-transform group-active:scale-90" style={{ color: "var(--color-text-muted)" }} />
                                </button>
                            </div>

                            {/* Date label */}
                            <p
                                className="text-xs font-medium mb-4 px-2 py-1.5 rounded-md"
                                style={{
                                    fontFamily: "var(--font-mono)",
                                    backgroundColor: "var(--color-panel-tint)",
                                    color: accentColor,
                                }}
                            >
                                {rangeLabel}
                            </p>

                            {/* Name input */}
                            <input
                                ref={inputRef}
                                type="text"
                                placeholder="Name this plan..."
                                value={label}
                                onChange={(e) => setLabel(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                                className="w-full bg-transparent text-lg font-semibold border-b-2 transition-colors outline-none pb-2 mb-4 placeholder:opacity-30"
                                style={{
                                    fontFamily: "var(--font-sans)",
                                    color: "var(--color-text)",
                                    borderColor: "var(--color-border)",
                                }}
                            />

                            {/* Notes textarea */}
                            <textarea
                                placeholder="Add notes..."
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                rows={3}
                                className="w-full bg-transparent text-sm border rounded-lg p-2 mb-4 outline-none resize-none placeholder:opacity-30"
                                style={{
                                    fontFamily: "var(--font-sans)",
                                    color: "var(--color-text)",
                                    borderColor: "var(--color-border)",
                                }}
                            />

                            {/* Color swatches */}
                            <div className="mb-5">
                                <p
                                    className="text-[10px] font-bold uppercase tracking-[0.15em] mb-2"
                                    style={{ color: "var(--color-text-faint)" }}
                                >
                                    Color
                                </p>
                                <div className="flex gap-2">
                                    {COLOR_SWATCHES.map((c) => (
                                        <button
                                            key={c}
                                            onClick={() => setSelectedColor(c)}
                                            className="w-7 h-7 rounded-full transition-transform hover:scale-110 active:scale-95 flex items-center justify-center"
                                            style={{
                                                backgroundColor: c,
                                                boxShadow:
                                                    color === c ? `0 0 0 2px var(--color-paper), 0 0 0 4px ${c}` : "none",
                                            }}
                                            aria-label={`Select color ${c}`}
                                        >
                                            {color === c && <Check className="w-3.5 h-3.5 text-white" />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 mt-auto">
                                <button
                                    onClick={handleSave}
                                    disabled={!label.trim()}
                                    className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
                                    style={{
                                        backgroundColor: color,
                                        boxShadow: label.trim() ? `0 4px 14px ${color}40` : "none",
                                    }}
                                >
                                    Save Plan
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        clearSelection();
                                    }}
                                    className="w-full py-2 text-xs font-semibold transition-colors hover:bg-[var(--color-border)] rounded-lg"
                                    style={{ color: "var(--color-text-muted)" }}
                                >
                                    Discard
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
