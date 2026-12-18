import type { TColor } from "@/types/enums";

/**
 * The classes for each palette color: a soft tint with readable text for avatars,
 * a solid fill for swatches, bars and charts, a colored left edge for list rows,
 * and a faint band behind a page header. All have light and dark shades.
 *
 * The classes are written out in full so Tailwind can find them.
 */
export const COLORS: Record<
    TColor,
    { label: string; tint: string; solid: string; edge: string; band: string }
> = {
    slate: {
        label: "Slate",
        tint: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
        solid: "bg-slate-500 dark:bg-slate-400",
        edge: "border-l-slate-500/60 dark:border-l-slate-400/60",
        band: "border-slate-500/20 bg-slate-500/5 dark:border-slate-400/20 dark:bg-slate-400/10",
    },
    red: {
        label: "Red",
        tint: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
        solid: "bg-red-500 dark:bg-red-400",
        edge: "border-l-red-500/60 dark:border-l-red-400/60",
        band: "border-red-500/20 bg-red-500/5 dark:border-red-400/20 dark:bg-red-400/10",
    },
    orange: {
        label: "Orange",
        tint: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
        solid: "bg-orange-500 dark:bg-orange-400",
        edge: "border-l-orange-500/60 dark:border-l-orange-400/60",
        band: "border-orange-500/20 bg-orange-500/5 dark:border-orange-400/20 dark:bg-orange-400/10",
    },
    amber: {
        label: "Amber",
        tint: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
        solid: "bg-amber-500 dark:bg-amber-400",
        edge: "border-l-amber-500/60 dark:border-l-amber-400/60",
        band: "border-amber-500/20 bg-amber-500/5 dark:border-amber-400/20 dark:bg-amber-400/10",
    },
    green: {
        label: "Green",
        tint: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
        solid: "bg-green-500 dark:bg-green-400",
        edge: "border-l-green-500/60 dark:border-l-green-400/60",
        band: "border-green-500/20 bg-green-500/5 dark:border-green-400/20 dark:bg-green-400/10",
    },
    emerald: {
        label: "Emerald",
        tint: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
        solid: "bg-emerald-500 dark:bg-emerald-400",
        edge: "border-l-emerald-500/60 dark:border-l-emerald-400/60",
        band: "border-emerald-500/20 bg-emerald-500/5 dark:border-emerald-400/20 dark:bg-emerald-400/10",
    },
    teal: {
        label: "Teal",
        tint: "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
        solid: "bg-teal-500 dark:bg-teal-400",
        edge: "border-l-teal-500/60 dark:border-l-teal-400/60",
        band: "border-teal-500/20 bg-teal-500/5 dark:border-teal-400/20 dark:bg-teal-400/10",
    },
    sky: {
        label: "Sky",
        tint: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
        solid: "bg-sky-500 dark:bg-sky-400",
        edge: "border-l-sky-500/60 dark:border-l-sky-400/60",
        band: "border-sky-500/20 bg-sky-500/5 dark:border-sky-400/20 dark:bg-sky-400/10",
    },
    blue: {
        label: "Blue",
        tint: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
        solid: "bg-blue-500 dark:bg-blue-400",
        edge: "border-l-blue-500/60 dark:border-l-blue-400/60",
        band: "border-blue-500/20 bg-blue-500/5 dark:border-blue-400/20 dark:bg-blue-400/10",
    },
    indigo: {
        label: "Indigo",
        tint: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
        solid: "bg-indigo-500 dark:bg-indigo-400",
        edge: "border-l-indigo-500/60 dark:border-l-indigo-400/60",
        band: "border-indigo-500/20 bg-indigo-500/5 dark:border-indigo-400/20 dark:bg-indigo-400/10",
    },
    violet: {
        label: "Violet",
        tint: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
        solid: "bg-violet-500 dark:bg-violet-400",
        edge: "border-l-violet-500/60 dark:border-l-violet-400/60",
        band: "border-violet-500/20 bg-violet-500/5 dark:border-violet-400/20 dark:bg-violet-400/10",
    },
    pink: {
        label: "Pink",
        tint: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
        solid: "bg-pink-500 dark:bg-pink-400",
        edge: "border-l-pink-500/60 dark:border-l-pink-400/60",
        band: "border-pink-500/20 bg-pink-500/5 dark:border-pink-400/20 dark:bg-pink-400/10",
    },
};
