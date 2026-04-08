"use client";

import React from "react";
import { motion } from "framer-motion";
import type { RangeSegment } from "@/utils/dateUtils";
import { useCalendarStore } from "@/store/useCalendarStore";

interface RangeHighlightProps {
    segments: RangeSegment[];
    totalRows: number;
    startCol: number; // Column of selection start in its row
    endCol: number; // Column of selection end in its row
    isFirstRow: (seg: RangeSegment) => boolean;
    isLastRow: (seg: RangeSegment) => boolean;
}

/**
 * Renders the flowing continuous highlight band across week rows.
 * Each segment is one row's portion of the selection, absolutely positioned
 * behind the day cells.
 */
export default function RangeHighlight({
    segments,
    isFirstRow,
    isLastRow,
}: RangeHighlightProps) {
    const { accentColor } = useCalendarStore();

    if (segments.length === 0) return null;

    return (
        <>
            {segments.map((seg, i) => {
                const first = isFirstRow(seg);
                const last = isLastRow(seg);
                const isSingle = first && last && seg.startCol === seg.endCol;

                // Calculate position and size as percentages of the 7-column grid
                const colWidth = 100 / 7; // ~14.28%
                const left = seg.startCol * colWidth;
                const width = (seg.endCol - seg.startCol + 1) * colWidth;

                // Border radius based on position
                let borderRadius = "0";
                if (isSingle) {
                    borderRadius = "9999px";
                } else {
                    const tl = first ? "9999px" : "0";
                    const tr = last ? "9999px" : "0";
                    const br = last ? "9999px" : "0";
                    const bl = first ? "9999px" : "0";
                    borderRadius = `${tl} ${tr} ${br} ${bl}`;
                }

                return (
                    <motion.div
                        key={`seg-${seg.rowIndex}`}
                        initial={{ scaleX: 0, opacity: 0 }}
                        animate={{ scaleX: 1, opacity: 1 }}
                        transition={{
                            duration: 0.2,
                            delay: i * 0.03,
                            ease: "easeOut",
                        }}
                        style={{
                            position: "absolute",
                            top: `${seg.rowIndex * (100 / 6)}%`,
                            left: `${left}%`,
                            width: `${width}%`,
                            height: `${100 / 6}%`,
                            backgroundColor: accentColor,
                            opacity: 0.35,
                            borderRadius,
                            transformOrigin: "left center",
                            zIndex: 0,
                            pointerEvents: "none",
                        }}
                    />
                );
            })}
        </>
    );
}
