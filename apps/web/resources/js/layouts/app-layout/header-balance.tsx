import type { TCurrency } from "@/types/enums";

import { Link } from "@inertiajs/react";
import { RiWallet3Line } from "@remixicon/react";
import { formatCurrency } from "@/lib/formats";

export const HeaderBalance = ({
    balances,
}: {
    balances: Partial<Record<TCurrency, string>>;
}) => {
    const entries = Object.entries(balances) as [TCurrency, string][];

    return (
        <Link
            href={route("accounts.index")}
            aria-label="Total balance"
            className="hidden items-center gap-2 px-2 py-1 text-sm transition-colors hover:bg-muted sm:flex"
        >
            <RiWallet3Line className="size-4 text-muted-foreground" />
            <span className="font-medium tabular-nums">
                {entries.length === 0
                    ? formatCurrency(0)
                    : entries
                          .map(([currency, balance]) => formatCurrency(Number(balance), currency))
                          .join(" · ")}
            </span>
        </Link>
    );
};
