import {
    startOfMonth,
    endOfMonth,
    startOfWeek,
    addDays,
    isSameMonth,
    isSameDay,
    isWithinInterval,
    format,
    getDay,
} from "date-fns";

export interface DayInfo {
    date: Date;
    dateStr: string; // "YYYY-MM-DD"
    isCurrentMonth: boolean;
    isToday: boolean;
    isWeekend: boolean;
    dayOfWeek: number; // 0=Mon ... 6=Sun (ISO week)
}

/**
 * Generate a 42-day grid (6 weeks) for a given month.
 * Week starts on Monday (ISO standard).
 */
export function getMonthGrid(year: number, month: number): DayInfo[] {
    const reference = new Date(year, month, 1);
    const today = new Date();
    const monthStart = startOfMonth(reference);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });

    return Array.from({ length: 42 }).map((_, i) => {
        const date = addDays(gridStart, i);
        const dow = getDay(date); // 0=Sun, 1=Mon...6=Sat
        // Convert to ISO: Mon=0, Tue=1, ... Sun=6
        const isoDow = dow === 0 ? 6 : dow - 1;

        return {
            date,
            dateStr: format(date, "yyyy-MM-dd"),
            isCurrentMonth: isSameMonth(date, reference),
            isToday: isSameDay(date, today),
            isWeekend: isoDow >= 5, // Sat=5, Sun=6
            dayOfWeek: isoDow,
        };
    });
}

export interface RangeSegment {
    rowIndex: number;
    startCol: number; // 0-6
    endCol: number; // 0-6
}

/**
 * Given a selection range (start, end) and the 42-day grid,
 * compute per-row segments for the flowing highlight band.
 */
export function getRangeSegments(
    start: Date,
    end: Date,
    grid: DayInfo[]
): RangeSegment[] {
    const segments: RangeSegment[] = [];

    // Get indices of start and end in the grid
    let startIdx = -1;
    let endIdx = -1;

    for (let i = 0; i < grid.length; i++) {
        if (isSameDay(grid[i].date, start)) startIdx = i;
        if (isSameDay(grid[i].date, end)) endIdx = i;
    }

    if (startIdx === -1 || endIdx === -1) return segments;
    if (startIdx > endIdx) [startIdx, endIdx] = [endIdx, startIdx];

    const startRow = Math.floor(startIdx / 7);
    const endRow = Math.floor(endIdx / 7);

    for (let row = startRow; row <= endRow; row++) {
        const rowStart = row * 7;
        const rowEnd = rowStart + 6;

        const segStart = Math.max(startIdx, rowStart);
        const segEnd = Math.min(endIdx, rowEnd);

        segments.push({
            rowIndex: row,
            startCol: segStart - rowStart,
            endCol: segEnd - rowStart,
        });
    }

    return segments;
}

/**
 * Format a date range label like "Apr 8 – 12" or "Apr 8 – May 2"
 */
export function formatRangeLabel(start: Date, end: Date): string {
    const sameMonth = start.getMonth() === end.getMonth();
    if (isSameDay(start, end)) {
        return format(start, "MMM d");
    }
    if (sameMonth) {
        return `${format(start, "MMM d")} – ${format(end, "d")}`;
    }
    return `${format(start, "MMM d")} – ${format(end, "MMM d")}`;
}
