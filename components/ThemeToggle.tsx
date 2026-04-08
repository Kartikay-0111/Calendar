"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useCalendarStore } from "@/store/useCalendarStore";

export default function ThemeToggle() {
    const { theme, toggleTheme } = useCalendarStore();

    return (
        <motion.button
            onClick={toggleTheme}
            className="fixed top-4 right-4 z-50 p-2.5 rounded-full backdrop-blur-md border transition-colors"
            style={{
                backgroundColor:
                    theme === "light" ? "rgba(255,255,255,0.7)" : "rgba(30,30,30,0.7)",
                borderColor:
                    theme === "light" ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.1)",
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
            <motion.div
                initial={false}
                animate={{ rotate: theme === "light" ? 0 : 180 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
            >
                {theme === "light" ? (
                    <Moon className="w-4 h-4 text-[var(--color-text)]" />
                ) : (
                    <Sun className="w-4 h-4 text-[var(--color-text)]" />
                )}
            </motion.div>
        </motion.button>
    );
}
