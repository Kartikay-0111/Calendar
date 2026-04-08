# Wall Calendar — Interactive Planner

A production-grade, interactive wall calendar web app with realistic 3D effects, drag-to-select range planning, and dynamic color themes.

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.


## Tech Stack

| Layer | Technology |
|---|---|
| Framework | **Next.js 16** (App Router) |
| Language | **TypeScript** |
| Styling | **Tailwind CSS v4** |
| Animation | **Framer Motion** |
| State | **Zustand** with `persist` middleware |
| Dates | **date-fns** |
| Icons | **Lucide React** |

## Features

### 🎨 Dynamic Color Extraction
The accent color is extracted from the hero image using the **Canvas API**. When a month changes or a custom image is uploaded, we:
1. Draw the image to an offscreen canvas
2. Sample a 50×50 pixel region from the center
3. Average the RGB values and convert to HSL
4. Adjust saturation (≥50%) and lightness (45–55%) for vibrancy
5. Apply the color to: selected day circles, range highlight bands, weekend text, and the plan card

This is implemented in `utils/colorUtils.ts` → `extractDominantColor()` and consumed via the `useDominantColor` hook.

### 📅 Drag-to-Select Range
The signature interaction: click and drag across days to select a date range.
- Uses `mousedown`/`mousemove`/`mouseup` on the grid container
- Each `DayCell` has a `data-date` attribute — the handler reads `event.target.closest('[data-date]')` to identify the day
- Touch support: tap-tap selection (first tap = start, second tap = end)
- The selected range renders as a **flowing highlight band** with rounded caps on start/end

Implemented in `hooks/useDragSelection.ts`.

### 🧊 3D Mouse Tilt
On desktop, the calendar card responds to mouse position with a live 3D tilt:
- `useSpring` from Framer Motion drives `rotateX` and `rotateY` values
- Mouse position is normalized to ±0.5 from center and mapped to ±4 degrees
- On `mouseleave`, springs return to 0 for a smooth snap-back
- Disabled on mobile for performance and touch usability

Implemented in `hooks/useMouseTilt.ts`.

### 🌙 Dark Mode
Toggle between light (warm paper `#FAF8F5`) and dark (`#141414`) themes. Colors defined as CSS custom properties in `globals.css` and toggled via `data-theme` attribute.

### 💾 Persistence
Plans are saved to `localStorage` via Zustand's `persist` middleware under the key `wall-calendar-plans`. The store partializes to only persist: plans, theme, accent color, and current date.

## Architecture

```
components/
  CalendarApp.tsx             ← Root: 3D wrapper, panels
  SpiralBinding.tsx           ← CSS metallic rings
  ThemeToggle.tsx              ← Sun/Moon toggle
  HeroPanel/HeroPanel.tsx     ← Image + overlay + nav
  CalendarGrid/
    CalendarGrid.tsx          ← Grid + page flip
    DayCell.tsx               ← Individual cell
    WeekdayHeader.tsx         ← MON-SUN header
    RangeHighlight.tsx        ← Flowing band renderer
  PlansPanel/
    PlansPanel.tsx            ← Lined notepad panel
    PlanCard.tsx              ← Plan creation form
    PlanEntry.tsx             ← Saved plan row

store/useCalendarStore.ts     ← Zustand + persist
hooks/                        ← useMouseTilt, useDominantColor, useDragSelection
data/                         ← defaultImages, holidays
utils/                        ← dateUtils, colorUtils
```