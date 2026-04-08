"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCalendarStore } from "@/store/useCalendarStore";
import { useMouseTilt } from "@/hooks/useMouseTilt";
import SpiralBinding from "./SpiralBinding";
import ThemeToggle from "./ThemeToggle";
import HeroPanel from "./HeroPanel/HeroPanel";
import CalendarGrid from "./CalendarGrid/CalendarGrid";
import PlansPanel from "./PlansPanel/PlansPanel";
import PlanCard from "./PlansPanel/PlanCard";

export default function CalendarApp() {
    const { theme, goToNextMonth, goToPrevMonth } = useCalendarStore();
    const { ref: tiltRef, rotateX, rotateY, onMouseMove: onTiltMove, onMouseLeave: onTiltLeave } = useMouseTilt(3);
    const [isMobile, setIsMobile] = useState(false);
    const [mounted, setMounted] = useState(false);

    // --- Page flip state ---
    const pageRef = useRef<HTMLDivElement>(null);
    const [flipProgress, setFlipProgress] = useState(0);
    const [isFlipping, setIsFlipping] = useState(false);
    const [cornerHover, setCornerHover] = useState<"left" | "right" | null>(null);
    const dragStartRef = useRef<{ x: number; y: number } | null>(null);
    const isDraggingRef = useRef(false);
    const flipDirRef = useRef<"next" | "prev">("next");

    const FLIP_THRESHOLD = 0.3;

    useEffect(() => {
        setMounted(true);
        const check = () => setIsMobile(window.innerWidth < 768);
        check();
        window.addEventListener("resize", check);
        return () => window.removeEventListener("resize", check);
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);

    // --- Flip handlers (whole page, from the bottom) ---
    const handlePointerDown = useCallback((e: React.PointerEvent) => {
        const rect = pageRef.current?.getBoundingClientRect();
        if (!rect) return;
        const y = e.clientY - rect.top;
        const x = e.clientX - rect.left;

        // Only start flip from bottom 30% of the page
        if (y < rect.height * 0.7) return;

        const isRight = x > rect.width * 0.6;
        const isLeft = x < rect.width * 0.4;
        if (!isRight && !isLeft) return;

        isDraggingRef.current = true;
        dragStartRef.current = { x: e.clientX, y: e.clientY };
        flipDirRef.current = isRight ? "next" : "prev";
        setFlipProgress(0);
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }, []);

    const handlePointerMove = useCallback((e: React.PointerEvent) => {
        const rect = pageRef.current?.getBoundingClientRect();
        if (!rect) return;

        // Update corner hover
        if (!isDraggingRef.current) {
            const y = e.clientY - rect.top;
            const x = e.clientX - rect.left;
            const isBottom = y > rect.height * 0.75;
            if (isBottom && x > rect.width * 0.7) setCornerHover("right");
            else if (isBottom && x < rect.width * 0.3) setCornerHover("left");
            else setCornerHover(null);
            return;
        }

        if (!dragStartRef.current) return;
        const dy = dragStartRef.current.y - e.clientY;
        const progress = Math.min(Math.max(dy / (rect.height * 0.5), 0), 1);
        setFlipProgress(progress);
    }, []);

    const handlePointerUp = useCallback(() => {
        if (!isDraggingRef.current) return;
        isDraggingRef.current = false;

        if (flipProgress >= FLIP_THRESHOLD) {
            setIsFlipping(true);
            setFlipProgress(1);
            setTimeout(() => {
                if (flipDirRef.current === "next") goToNextMonth();
                else goToPrevMonth();
                setFlipProgress(0);
                setIsFlipping(false);
            }, 450);
        } else {
            setFlipProgress(0);
        }
        dragStartRef.current = null;
    }, [flipProgress, goToNextMonth, goToPrevMonth]);

    const handlePointerLeave = useCallback(() => {
        setCornerHover(null);
        if (isDraggingRef.current) {
            handlePointerUp();
        }
    }, [handlePointerUp]);

    if (!mounted) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6 wall-bg">
                <div className="w-full max-w-[580px] aspect-[3/4] rounded-sm"
                    style={{ backgroundColor: "var(--color-paper)" }} />
            </div>
        );
    }

    // The whole page curls upward from the bottom
    const curlAngle = flipProgress * -120; // up to 120deg fold  
    const curlShadow = flipProgress * 0.4;

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10 wall-bg"
            style={{ perspective: "1800px" }}
        >
            <ThemeToggle />

            <div
                ref={tiltRef}
                onMouseMove={isMobile ? undefined : onTiltMove}
                onMouseLeave={isMobile ? undefined : onTiltLeave}
                className="w-full max-w-[580px] relative"
            >
                <motion.div
                    style={{
                        rotateX: isMobile ? 0 : rotateX,
                        rotateY: isMobile ? 0 : rotateY,
                        transformStyle: "preserve-3d",
                    }}
                >
                    {/* Wall shadow */}
                    <div
                        className="absolute -bottom-10 left-8 right-8 h-20 rounded-[50%] blur-3xl z-0"
                        style={{ background: "rgba(0,0,0,0.18)" }}
                    />

                    {/* ===== CALENDAR STRUCTURE ===== */}
                    <div className="relative z-10">

                        {/* Hanging nail — positioned to look pinched into the calendar */}
                        <div className="absolute left-1/2 -translate-x-1/2 -top-5 flex flex-col items-center z-30">
                            <div className="w-4 h-4 rounded-full nail-shadow"
                                style={{ background: "radial-gradient(circle at 35% 35%, #bbb 0%, #888 40%, #555 80%, #333 100%)", border: "1px solid rgba(0,0,0,0.2)" }} />
                            <div className="w-0.5 h-1 rounded-full"
                                style={{ background: "#666", boxShadow: "0 1px 2px rgba(0,0,0,0.3)" }} />
                        </div>

                        {/* ===== SPIRAL BINDING at the TOP ===== */}
                        <div className="relative z-20 mb-[-14px]">
                            <SpiralBinding />
                        </div>

                        {/* ===== THE PAGE — one unified sheet that flips ===== */}
                        <div
                            ref={pageRef}
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onPointerLeave={handlePointerLeave}
                            className="relative bg-paper-grain overflow-hidden select-none"
                            style={{
                                userSelect: "none",
                                WebkitUserSelect: "none",
                                backgroundColor: "var(--color-paper)",
                                transformOrigin: "top center",
                                transform: `rotateX(${curlAngle}deg)`,
                                transition: !isDraggingRef.current ? "transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)" : "none",
                                backfaceVisibility: "hidden",
                                boxShadow: `
                                    0 25px 60px var(--color-shadow),
                                    0 8px 20px var(--color-shadow-soft),
                                    0 0 1px rgba(0,0,0,0.08)
                                `,
                            }}
                        >
                            {/* Hero Image (top of the page) */}
                            <HeroPanel />

                            {/* Navigation arrows */}
                            <div className="flex items-center justify-between px-5 pt-4 pb-1">
                                <button onClick={(e) => { e.stopPropagation(); goToPrevMonth(); }}
                                    className="p-1.5 rounded-full hover:bg-[var(--color-border)] transition-colors active:scale-90"
                                    aria-label="Previous Month">
                                    <ChevronLeft className="w-4 h-4" style={{ color: "var(--color-text-muted)" }} />
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); goToNextMonth(); }}
                                    className="p-1.5 rounded-full hover:bg-[var(--color-border)] transition-colors active:scale-90"
                                    aria-label="Next Month">
                                    <ChevronRight className="w-4 h-4" style={{ color: "var(--color-text-muted)" }} />
                                </button>
                            </div>

                            {/* Grid + Notes */}
                            <div className="flex flex-col sm:flex-row">
                                <div className="hidden sm:block sm:w-[40%] border-r flex-shrink-0"
                                    style={{ borderColor: "var(--color-border)" }}>
                                    <PlansPanel />
                                </div>
                                <div className="flex-1 relative">
                                    <CalendarGrid />
                                </div>
                            </div>

                            {/* Mobile notes */}
                            <div className="sm:hidden border-t" style={{ borderColor: "var(--color-border)" }}>
                                <PlansPanel />
                            </div>

                            {/* Plan card */}
                            <PlanCard />

                            {/* Bottom paper edge */}
                            <div className="h-1"
                                style={{ background: "linear-gradient(to bottom, var(--color-paper), var(--color-paper-alt))" }} />

                            {/* Page curl shadow overlay */}
                            {flipProgress > 0 && (
                                <div className="absolute inset-0 pointer-events-none z-40"
                                    style={{
                                        background: `linear-gradient(to top, rgba(0,0,0,${curlShadow}) 0%, transparent 50%)`,
                                    }} />
                            )}

                            {/* Corner peel hints */}
                            {cornerHover === "right" && flipProgress === 0 && !isFlipping && (
                                <>
                                    <div className="absolute bottom-0 right-0 w-16 h-16 z-40 pointer-events-none transition-all duration-300"
                                        style={{
                                            background: "linear-gradient(135deg, transparent 45%, rgba(0,0,0,0.04) 45%, var(--color-paper-alt) 100%)",
                                            boxShadow: "-2px -2px 8px rgba(0,0,0,0.1)",
                                            transform: "scaleY(1.1)",
                                        }} />
                                    <div className="absolute bottom-3 right-5 z-50 pointer-events-none">
                                        <p className="text-[9px] font-medium tracking-wider uppercase text-[var(--color-text-faint)]">
                                            ↑ Flip
                                        </p>
                                    </div>
                                </>
                            )}
                            {cornerHover === "left" && flipProgress === 0 && !isFlipping && (
                                <>
                                    <div className="absolute bottom-0 left-0 w-16 h-16 z-40 pointer-events-none transition-all duration-300"
                                        style={{
                                            background: "linear-gradient(225deg, transparent 45%, rgba(0,0,0,0.04) 45%, var(--color-paper-alt) 100%)",
                                            boxShadow: "2px -2px 8px rgba(0,0,0,0.1)",
                                            transform: "scaleY(1.1)",
                                        }} />
                                    <div className="absolute bottom-3 left-5 z-50 pointer-events-none">
                                        <p className="text-[9px] font-medium tracking-wider uppercase text-[var(--color-text-faint)]">
                                            ↑ Flip
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Back of the page (visible during flip) */}
                        {flipProgress > 0.05 && (
                            <div
                                className="absolute top-[14px] left-0 right-0 bottom-0 z-[5]"
                                style={{
                                    backgroundColor: "var(--color-paper-alt)",
                                    backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 39px, var(--color-border) 39px, var(--color-border) 40px)",
                                    opacity: Math.min(flipProgress * 2, 0.7),
                                    borderRadius: "0 0 2px 2px",
                                }}
                            />
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
