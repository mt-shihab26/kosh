import type { TColor } from "@/types/enums";

/**
 * The classes for each palette color: a soft tint with readable text for avatars,
 * and a solid fill for swatches, bars and charts. Both have light and dark shades.
 *
 * The classes are written out in full so Tailwind can find them.
 */
export const COLORS: Record<TColor, { label: string; tint: string; solid: string }> = {
    slate: {
        label: "Slate",
        tint: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
        solid: "bg-slate-500 dark:bg-slate-400",
    },
    red: {
        label: "Red",
        tint: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
        solid: "bg-red-500 dark:bg-red-400",
    },
    orange: {
        label: "Orange",
        tint: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
        solid: "bg-orange-500 dark:bg-orange-400",
    },
    amber: {
        label: "Amber",
        tint: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
        solid: "bg-amber-500 dark:bg-amber-400",
    },
    green: {
        label: "Green",
        tint: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
        solid: "bg-green-500 dark:bg-green-400",
    },
    emerald: {
        label: "Emerald",
        tint: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
        solid: "bg-emerald-500 dark:bg-emerald-400",
    },
    teal: {
        label: "Teal",
        tint: "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
        solid: "bg-teal-500 dark:bg-teal-400",
    },
    sky: {
        label: "Sky",
        tint: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
        solid: "bg-sky-500 dark:bg-sky-400",
    },
    blue: {
        label: "Blue",
        tint: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
        solid: "bg-blue-500 dark:bg-blue-400",
    },
    indigo: {
        label: "Indigo",
        tint: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
        solid: "bg-indigo-500 dark:bg-indigo-400",
    },
    violet: {
        label: "Violet",
        tint: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
        solid: "bg-violet-500 dark:bg-violet-400",
    },
    pink: {
        label: "Pink",
        tint: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
        solid: "bg-pink-500 dark:bg-pink-400",
    },
};
