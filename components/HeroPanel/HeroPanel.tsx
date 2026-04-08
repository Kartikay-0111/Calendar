"use client";

import React, { useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, ImageIcon } from "lucide-react";
import { useCalendarStore } from "@/store/useCalendarStore";
import { useDominantColor } from "@/hooks/useDominantColor";

const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

export default function HeroPanel() {
    const {
        currentDate,
        heroImages,
        setCustomImage,
        setAccentColor,
    } = useCalendarStore();

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragOver, setIsDragOver] = React.useState(false);

    const currentImageUrl = heroImages[currentDate.month];
    const dominantColor = useDominantColor(currentImageUrl);

    // Sync extracted color to store
    React.useEffect(() => {
        setAccentColor(dominantColor);
    }, [dominantColor, setAccentColor]);

    const processFile = useCallback(
        (file: File) => {
            if (!file.type.startsWith("image/")) return;
            const url = URL.createObjectURL(file);
            setCustomImage(currentDate.month, url);
        },
        [currentDate.month, setCustomImage]
    );

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragOver(false);
            if (e.dataTransfer.files?.[0]) processFile(e.dataTransfer.files[0]);
        },
        [processFile]
    );

    return (
        <div
            className="relative w-full overflow-hidden"
            style={{ aspectRatio: "4 / 3" }}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
        >
            {/* Hidden file input */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
                accept="image/*"
                className="hidden"
                aria-label="Upload calendar hero image"
            />

            {/* Image with crossfade */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={`${currentDate.year}-${currentDate.month}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0"
                >
                    {currentImageUrl ? (
                        <img
                            src={currentImageUrl}
                            alt={`${MONTH_NAMES[currentDate.month]} scenery`}
                            className="w-full h-full object-cover"
                            crossOrigin="anonymous"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center"
                            style={{ backgroundColor: "var(--color-paper-alt)" }}>
                            <ImageIcon className="w-16 h-16" style={{ color: "var(--color-faint)" }} />
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Drag overlay */}
            {isDragOver && (
                <div className="absolute inset-0 z-30 bg-black/40 backdrop-blur-sm flex items-center justify-center">
                    <div className="text-white text-lg font-semibold flex items-center gap-2">
                        <UploadCloud className="w-6 h-6" /> Drop image here
                    </div>
                </div>
            )}

            {/* Change image button on hover */}
            <div className="absolute inset-0 z-20 bg-black/0 hover:bg-black/30 transition-colors duration-300 group flex items-center justify-center">
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-2 px-4 py-2 bg-white/90 text-gray-900 rounded-full text-sm font-semibold shadow-lg hover:bg-white"
                >
                    <UploadCloud className="w-4 h-4" /> Change Image
                </button>
            </div>

            {/* Bottom-right month/year badge */}
            <div className="absolute bottom-0 right-0 z-30 p-5 sm:p-6">
                <div
                    className="px-5 py-3 rounded-tl-2xl"
                    style={{
                        background: `linear-gradient(135deg, ${dominantColor}ee, ${dominantColor}cc)`,
                        boxShadow: `0 4px 20px ${dominantColor}40`,
                    }}
                >
                    <p
                        className="text-sm font-light tracking-wide text-white/90"
                        style={{ fontFamily: "var(--font-serif)" }}
                    >
                        {currentDate.year}
                    </p>
                    <h2
                        className="text-2xl sm:text-3xl font-bold text-white tracking-tight uppercase"
                        style={{ fontFamily: "var(--font-sans)" }}
                    >
                        {MONTH_NAMES[currentDate.month]}
                    </h2>
                </div>
            </div>
        </div>
    );
}
