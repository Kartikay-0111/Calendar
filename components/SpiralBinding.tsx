"use client";

import React from "react";

/**
 * Realistic spiral/coil binding — sits at the seam between the
 * top (hero image) and bottom (calendar grid) halves.
 * Each coil is an elongated oval that visually wraps around the binding edge.
 */
export default function SpiralBinding() {
    const coilCount = 22;
    const coils = Array.from({ length: coilCount });

    return (
        <div className="relative w-full flex justify-center" aria-hidden="true">
            <div className="flex justify-between w-full px-5 sm:px-8 md:px-10">
                {coils.map((_, i) => (
                    <div key={i} className="relative flex items-center justify-center" style={{ width: "14px", height: "28px" }}>
                        {/* Top half of coil (behind top page) */}
                        <div
                            className="spiral-ring absolute rounded-full"
                            style={{
                                width: "10px",
                                height: "28px",
                                top: "0px",
                                boxShadow: `
                                    0.5px 1px 2px rgba(0,0,0,0.25),
                                    inset 0 -3px 4px rgba(0,0,0,0.12),
                                    inset 0 3px 4px rgba(255,255,255,0.35)
                                `,
                                animationDelay: `${i * 0.18}s`,
                            }}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
