import {
    formatArchivedLabel,
    formatDateInput,
    formatPath,
    formatTransactionTitle,
} from "@/lib/formats";

import { describe, expect, it } from "vite-plus/test";

describe("formatPath", () => {
    it("joins names with a breadcrumb separator", () => {
        expect(formatPath(["Living", "Food", "Groceries"])).toBe("Living › Food › Groceries");
    });
});

describe("formatArchivedLabel", () => {
    it("marks an archived label", () => {
        expect(formatArchivedLabel("bKash", true)).toBe("bKash (archived)");
    });

    it("leaves an active label unchanged", () => {
        expect(formatArchivedLabel("bKash", false)).toBe("bKash");
    });
});

describe("formatDateInput", () => {
    it("pads the month and day", () => {
        expect(formatDateInput(new Date(2026, 0, 5))).toBe("2026-01-05");
    });
});

describe("formatTransactionTitle", () => {
    const transaction = {
        type: "expense" as const,
        description: null,
        category: null,
        otherAccountName: null,
    };

    it("prefers the description", () => {
        expect(
            formatTransactionTitle({
                ...transaction,
                description: "Lunch",
                category: { name: "Food" },
            }),
        ).toBe("Lunch");
    });

    it("names the other account of a transfer", () => {
        expect(formatTransactionTitle({ ...transaction, otherAccountName: "bKash" })).toBe(
            "Transfer to bKash",
        );
        expect(
            formatTransactionTitle({ ...transaction, type: "income", otherAccountName: "bKash" }),
        ).toBe("Transfer from bKash");
    });

    it("falls back to the category name, then the type", () => {
        expect(formatTransactionTitle({ ...transaction, category: { name: "Food" } })).toBe("Food");
        expect(formatTransactionTitle(transaction)).toBe("Expense");
    });
});
