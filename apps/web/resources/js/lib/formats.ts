type TDateInput = string | number | Date;

const LOCALE = "en-BD";
const CURRENCY = "BDT";
const EMPTY = "—";

const toDate = (value: TDateInput): Date => (value instanceof Date ? value : new Date(value));

/**
 * Format a date in the medium style, such as "Dec 14, 2026".
 */
export const formatDate = (value: TDateInput | null | undefined, fallback = EMPTY): string => {
    if (value === null || value === undefined) {
        return fallback;
    }

    return new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium" }).format(toDate(value));
};

/**
 * Format a date and time in the medium and short styles, such as "Dec 14, 2026, 2:30 PM".
 */
export const formatDateTime = (value: TDateInput | null | undefined, fallback = EMPTY): string => {
    if (value === null || value === undefined) {
        return fallback;
    }

    return new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeStyle: "short" }).format(
        toDate(value),
    );
};

/**
 * Format a time in the short style, such as "2:30 PM".
 */
export const formatTime = (value: TDateInput | null | undefined, fallback = EMPTY): string => {
    if (value === null || value === undefined) {
        return fallback;
    }

    return new Intl.DateTimeFormat(LOCALE, { timeStyle: "short" }).format(toDate(value));
};

/**
 * Format a date relative to now, as "3 days ago" or "in 2 hours".
 */
export const formatRelativeTime = (
    value: TDateInput | null | undefined,
    fallback = EMPTY,
): string => {
    if (value === null || value === undefined) {
        return fallback;
    }

    const seconds = Math.round((toDate(value).getTime() - Date.now()) / 1000);

    const units: [Intl.RelativeTimeFormatUnit, number][] = [
        ["year", 60 * 60 * 24 * 365],
        ["month", 60 * 60 * 24 * 30],
        ["week", 60 * 60 * 24 * 7],
        ["day", 60 * 60 * 24],
        ["hour", 60 * 60],
        ["minute", 60],
        ["second", 1],
    ];

    const [unit, size] = units.find(([, size]) => Math.abs(seconds) >= size) ?? ["second", 1];

    return new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" }).format(
        Math.round(seconds / size),
        unit,
    );
};

/**
 * Format a number with digit grouping, such as "123,456.5".
 */
export const formatNumber = (value: number, maximumFractionDigits = 2): string => {
    return new Intl.NumberFormat(LOCALE, { maximumFractionDigits }).format(value);
};

/**
 * Format an amount of money in the given currency, such as "BDT 123,456.50".
 */
export const formatCurrency = (value: number, currency = CURRENCY): string => {
    return new Intl.NumberFormat(LOCALE, { style: "currency", currency }).format(value);
};

/**
 * Format a count with the right singular or plural noun, as "1 subcategory" or "3 subcategories".
 */
export const formatCount = (count: number, singular: string, plural = `${singular}s`): string => {
    return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
};

/**
 * Join names into a breadcrumb-style path, as "Living › Food › Groceries".
 */
export const formatPath = (names: string[]): string => {
    return names.join(" › ");
};
