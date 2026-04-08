import { create } from "zustand";
import { persist } from "zustand/middleware";
import defaultImages from "@/data/defaultImages";

export interface Plan {
    id: string;
    start: string; // ISO date "YYYY-MM-DD"
    end: string; // ISO date "YYYY-MM-DD"
    label: string;
    note: string;
    color: string; // hex
    monthKey: string; // "YYYY-MM" for filtering
}

export interface Selection {
    start: string | null; // ISO date "YYYY-MM-DD"
    end: string | null;
    isDragging: boolean;
}

interface CalendarState {
    // Month navigation
    currentDate: { year: number; month: number };
    monthDirection: number;
    goToNextMonth: () => void;
    goToPrevMonth: () => void;

    // Hero image
    heroImages: Record<number, string>; // month index → URL
    setCustomImage: (month: number, url: string) => void;

    // Range selection
    selection: Selection;
    startDrag: (dateStr: string) => void;
    updateDrag: (dateStr: string) => void;
    endDrag: () => void;
    setSelection: (start: string | null, end: string | null) => void;
    clearSelection: () => void;

    // Plans
    plans: Plan[];
    addPlan: (plan: Omit<Plan, "id">) => void;
    updatePlan: (id: string, updates: Partial<Plan>) => void;
    deletePlan: (id: string) => void;

    // Theme
    theme: "light" | "dark";
    toggleTheme: () => void;

    // Accent color
    accentColor: string;
    setAccentColor: (color: string) => void;

    // UI state
    hoveredPlanId: string | null;
    setHoveredPlanId: (id: string | null) => void;
    editingPlanId: string | null;
    setEditingPlanId: (id: string | null) => void;
}

const now = new Date();

export const useCalendarStore = create<CalendarState>()(
    persist(
        (set) => ({
            // Month navigation
            currentDate: { year: now.getFullYear(), month: now.getMonth() },
            monthDirection: 0,

            goToNextMonth: () =>
                set((state) => {
                    const next =
                        state.currentDate.month === 11
                            ? { year: state.currentDate.year + 1, month: 0 }
                            : {
                                year: state.currentDate.year,
                                month: state.currentDate.month + 1,
                            };
                    return { currentDate: next, monthDirection: 1 };
                }),

            goToPrevMonth: () =>
                set((state) => {
                    const prev =
                        state.currentDate.month === 0
                            ? { year: state.currentDate.year - 1, month: 11 }
                            : {
                                year: state.currentDate.year,
                                month: state.currentDate.month - 1,
                            };
                    return { currentDate: prev, monthDirection: -1 };
                }),

            // Hero images — preloaded with defaults
            heroImages: { ...defaultImages },
            setCustomImage: (month, url) =>
                set((state) => ({
                    heroImages: { ...state.heroImages, [month]: url },
                })),

            // Selection
            selection: { start: null, end: null, isDragging: false },

            startDrag: (dateStr) =>
                set({
                    selection: { start: dateStr, end: dateStr, isDragging: true },
                }),

            updateDrag: (dateStr) =>
                set((state) => {
                    if (!state.selection.isDragging || !state.selection.start)
                        return state;
                    return {
                        selection: {
                            ...state.selection,
                            end: dateStr,
                        },
                    };
                }),

            endDrag: () =>
                set((state) => ({
                    selection: { ...state.selection, isDragging: false },
                })),

            setSelection: (start, end) =>
                set((state) => ({
                    selection: { ...state.selection, start, end },
                })),

            clearSelection: () =>
                set({
                    selection: { start: null, end: null, isDragging: false },
                }),

            // Plans
            plans: [],

            addPlan: (plan) =>
                set((state) => ({
                    plans: [
                        ...state.plans,
                        { ...plan, id: crypto.randomUUID() },
                    ],
                    selection: { start: null, end: null, isDragging: false },
                })),

            updatePlan: (id, updates) =>
                set((state) => ({
                    plans: state.plans.map((p) =>
                        p.id === id ? { ...p, ...updates } : p
                    ),
                })),

            deletePlan: (id) =>
                set((state) => ({
                    plans: state.plans.filter((p) => p.id !== id),
                })),

            // Theme
            theme: "light",
            toggleTheme: () =>
                set((state) => ({
                    theme: state.theme === "light" ? "dark" : "light",
                })),

            // Accent
            accentColor: "#2D6BE4",
            setAccentColor: (color) => set({ accentColor: color }),

            // UI
            hoveredPlanId: null,
            setHoveredPlanId: (id) => set({ hoveredPlanId: id }),
            editingPlanId: null,
            setEditingPlanId: (id) => set({ editingPlanId: id }),
        }),
        {
            name: "wall-calendar-plans",
            partialize: (state) => ({
                plans: state.plans,
                theme: state.theme,
                accentColor: state.accentColor,
                currentDate: state.currentDate,
            }),
        }
    )
);
