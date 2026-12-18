import type { TCurrency } from "@/types/enums";

import { useEffect, useState } from "react";
import { Link } from "@inertiajs/react";
import { RiCoinsLine } from "@remixicon/react";
import { formatCurrency } from "@/lib/formats";

const REVEAL_SECONDS = 5;

export const HeaderBalance = ({ balances }: { balances: Partial<Record<TCurrency, string>> }) => {
    const entries = Object.entries(balances) as [TCurrency, string][];
    const [isRevealed, setIsRevealed] = useState(false);

    useEffect(() => {
        if (!isRevealed) {
            return;
        }

        const timeout = setTimeout(() => setIsRevealed(false), REVEAL_SECONDS * 1000);

        return () => clearTimeout(timeout);
    }, [isRevealed]);

    const className =
        "flex h-9 w-40 cursor-pointer items-center justify-center gap-1.5 bg-muted px-3 text-sm transition-colors hover:bg-muted/70 sm:w-48";

    if (!isRevealed) {
        return (
            <button
                type="button"
                aria-label="Show cash balance"
                title="Show cash balance"
                className={className}
                onClick={() => setIsRevealed(true)}
            >
                <RiCoinsLine className="size-4 shrink-0" />
                Tap for balance
            </button>
        );
    }

    return (
        <Link
            href={route("accounts.index", { type: "cash" })}
            aria-label="Cash balance"
            title="Cash accounts"
            className={className}
        >
            <RiCoinsLine className="size-4 shrink-0" />
            <span className="animate-in truncate font-medium tabular-nums duration-300 fade-in slide-in-from-left-2">
                {entries.length === 0
                    ? formatCurrency(0)
                    : entries
                          .map(([currency, balance]) => formatCurrency(Number(balance), currency))
                          .join(" · ")}
            </span>
        </Link>
    );
};
