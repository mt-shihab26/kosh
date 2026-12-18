import type { TCurrency } from "@/types/enums";

import { useEffect, useState } from "react";
import { Link } from "@inertiajs/react";
import { RiCashLine } from "@remixicon/react";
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
        "hidden cursor-pointer items-center gap-2 p-1 pr-2 text-sm transition-colors hover:bg-muted sm:flex";

    const icon = (
        <div className="flex aspect-square size-8 items-center justify-center bg-sidebar-primary text-sidebar-primary-foreground">
            <RiCashLine className="size-5" />
        </div>
    );

    if (!isRevealed) {
        return (
            <button
                type="button"
                aria-label="Show cash balance"
                title="Show cash balance"
                className={className}
                onClick={() => setIsRevealed(true)}
            >
                {icon}
                <span className="font-semibold">Tap for balance</span>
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
            {icon}
            <span className="animate-in font-semibold tabular-nums duration-300 fade-in slide-in-from-left-2">
                {entries.length === 0
                    ? formatCurrency(0)
                    : entries
                          .map(([currency, balance]) => formatCurrency(Number(balance), currency))
                          .join(" · ")}
            </span>
        </Link>
    );
};
