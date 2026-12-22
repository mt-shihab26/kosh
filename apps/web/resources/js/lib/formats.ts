import type { TAccountType, TBudgetPeriod, TFrequency, TTransactionType } from "@/types/enums";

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
 * Format the UTC offset of the local timezone on a date, in the ISO 8601 style, such as "+06:00" or "-03:30".
 */
export const formatUtcOffset = (value: TDateInput = new Date()): string => {
    const offset = -toDate(value).getTimezoneOffset();
    const hours = String(Math.floor(Math.abs(offset) / 60)).padStart(2, "0");
    const minutes = String(Math.abs(offset) % 60).padStart(2, "0");

    return `${offset < 0 ? "-" : "+"}${hours}:${minutes}`;
};

/**
 * Format a date and time in local time, in the medium and short styles, with the UTC offset unless left out, such as "Dec 14, 2026, 2:30 PM (+06:00)".
 */
export const formatDateTime = (
    value: TDateInput | null | undefined,
    fallback = EMPTY,
    withOffset = true,
): string => {
    if (value === null || value === undefined) {
        return fallback;
    }

    const date = toDate(value);
    const formatted = new Intl.DateTimeFormat(LOCALE, {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);

    return withOffset ? `${formatted} (${formatUtcOffset(date)})` : formatted;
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
 * Format a date and time briefly for list rows, as "Dec 18 · 4:08 PM", adding the year only when it isn't this year.
 */
export const formatShortDateTime = (
    value: TDateInput | null | undefined,
    fallback = EMPTY,
): string => {
    if (value === null || value === undefined) {
        return fallback;
    }

    const date = toDate(value);
    const day = new Intl.DateTimeFormat(LOCALE, {
        month: "short",
        day: "numeric",
        year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
    }).format(date);

    return `${day} · ${formatTime(date)}`;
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
 * Format a "YYYY-MM" month as its short name, such as "Dec", or with the year, such as "Dec 2026".
 */
export const formatMonth = (value: string, withYear = false): string => {
    const [year, month] = value.split("-").map(Number);

    return new Intl.DateTimeFormat(LOCALE, {
        month: "short",
        ...(withYear && { year: "numeric" }),
    }).format(new Date(year, month - 1, 1));
};

/**
 * Format a date's month in full with its year, such as "December 2026".
 */
export const formatMonthName = (value: TDateInput): string => {
    return new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric" }).format(
        toDate(value),
    );
};

/**
 * Format a number with digit grouping, such as "123,456.5".
 */
export const formatNumber = (value: number, maximumFractionDigits = 2): string => {
    return new Intl.NumberFormat(LOCALE, { maximumFractionDigits }).format(value);
};

/**
 * Format a number in the short compact style, such as "1.5K" or "2.5M".
 */
export const formatCompactNumber = (value: number): string => {
    return new Intl.NumberFormat(LOCALE, { notation: "compact" }).format(value);
};

/**
 * Format an amount of money in the given currency, such as "৳123,456.50".
 */
export const formatCurrency = (value: number, currency = CURRENCY): string => {
    return new Intl.NumberFormat(LOCALE, {
        style: "currency",
        currency,
        currencyDisplay: "narrowSymbol",
    }).format(value);
};

/**
 * Format the sign of a currency, such as "৳" for BDT or "$" for USD.
 */
export const formatCurrencySymbol = (currency = CURRENCY): string => {
    return (
        new Intl.NumberFormat(LOCALE, {
            style: "currency",
            currency,
            currencyDisplay: "narrowSymbol",
        })
            .formatToParts(0)
            .find((part) => part.type === "currency")?.value ?? currency
    );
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

/**
 * Format an amount of money with a leading sign, as "+৳500.00" or "−৳500.00".
 */
export const formatSignedCurrency = (
    value: number,
    isPositive: boolean,
    currency = CURRENCY,
): string => {
    return `${isPositive ? "+" : "−"}${formatCurrency(value, currency)}`;
};

/**
 * Format a date as the "YYYY-MM-DD" value a date input expects, in local time.
 */
export const formatDateInput = (value: TDateInput = new Date()): string => {
    const date = toDate(value);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${date.getFullYear()}-${month}-${day}`;
};

/**
 * Format a date as the "YYYY-MM-DDTHH:mm" value a datetime-local input expects, in local time.
 */
export const formatDateTimeInput = (value: TDateInput = new Date()): string => {
    const date = toDate(value);
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${formatDateInput(date)}T${hours}:${minutes}`;
};

/**
 * Format a local "YYYY-MM-DDTHH:mm" datetime-local value as a UTC ISO 8601 string for the server,
 * such as "2026-12-15T03:52:00.000Z". An empty value stays empty.
 */
export const formatUtcDateTime = (value: string): string => {
    return value && new Date(value).toISOString();
};

/**
 * Format an option label, marking it when it is archived, as "bKash (archived)".
 */
export const formatArchivedLabel = (label: string, archived: boolean): string => {
    return archived ? `${label} (archived)` : label;
};

/**
 * Format a transaction's title: its description, "Transfer to bKash" / "Transfer from bKash"
 * for a transfer, "Split across 3 categories" for a split one, or else its category name or type.
 */
export const formatTransactionTitle = (transaction: {
    type: TTransactionType;
    description: string | null;
    category: { name: string } | null;
    otherAccountName: string | null;
    splits_count?: number;
}): string => {
    if (transaction.description) {
        return transaction.description;
    }

    if (transaction.otherAccountName !== null) {
        return transaction.type === "income"
            ? `Transfer from ${transaction.otherAccountName}`
            : `Transfer to ${transaction.otherAccountName}`;
    }

    if (transaction.splits_count) {
        return `Split across ${transaction.splits_count} categories`;
    }

    return transaction.category?.name ?? (transaction.type === "income" ? "Income" : "Expense");
};

/**
 * Format a date range from two "YYYY-MM-DD" values, as "Dec 1, 2026 – Dec 14, 2026",
 * or a single date when both ends are the same day.
 */
export const formatDateRange = (from: string, to: string): string => {
    const toLocalDate = (value: string): Date => {
        const [year, month, day] = value.split("-").map(Number);

        return new Date(year, month - 1, day);
    };

    if (from === to) {
        return formatDate(toLocalDate(from));
    }

    return `${from ? formatDate(toLocalDate(from)) : "…"} – ${to ? formatDate(toLocalDate(to)) : "…"}`;
};

/**
 * Format a "YYYY-MM-DD" day as "Today", "Yesterday", or with its weekday, such as "Mon, Dec 14, 2026".
 */
export const formatDay = (value: string): string => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (value === formatDateInput()) {
        return "Today";
    }

    if (value === formatDateInput(yesterday)) {
        return "Yesterday";
    }

    return new Intl.DateTimeFormat(LOCALE, {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(date);
};

/**
 * Format a size in bytes with the largest fitting unit, as "512 B", "1.5 KB" or "20 MB".
 */
export const formatFileSize = (bytes: number): string => {
    const units = ["B", "KB", "MB", "GB"];
    let size = bytes;
    let unit = 0;

    while (size >= 1024 && unit < units.length - 1) {
        size /= 1024;
        unit++;
    }

    return `${formatNumber(size, unit === 0 ? 0 : 1)} ${units[unit]}`;
};

/**
 * Format how often something repeats, as "Every month" or "Every 2 weeks".
 */
export const formatSchedule = (frequency: TFrequency, interval: number): string => {
    const unit = { daily: "day", weekly: "week", monthly: "month", yearly: "year" }[frequency];

    return interval === 1 ? `Every ${unit}` : `Every ${interval} ${unit}s`;
};

export const formatCurrentPeriod = (period: TBudgetPeriod): string => {
    return { weekly: "This week", monthly: "This month", yearly: "This year" }[period];
};

/**
 * Format an account type for display, such as "MFS" or "Credit card".
 */
export const formatAccountType = (type: TAccountType): string => {
    return { cash: "Cash", bank: "Bank", mfs: "MFS", credit_card: "Credit card", loan: "Loan" }[
        type
    ];
};
