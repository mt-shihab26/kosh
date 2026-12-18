import type { TCurrency } from "@/types/enums";

import { useEffect, useState } from "react";
import { useHiddenAmounts } from "@/hooks/use-hidden-amounts";

import { RiCoinsLine, RiEyeLine, RiEyeOffLine } from "@remixicon/react";
import { Link } from "@inertiajs/react";
import { Money } from "@/components/elements/money";

const REVEAL_SECONDS = 5;

export const HeaderBalance = ({ balances }: { balances: Partial<Record<TCurrency, string>> }) => {
    const entries = Object.entries(balances) as [TCurrency, string][];
    const [isRevealed, setIsRevealed] = useState(false);
    const { isHidden, toggle } = useHiddenAmounts();

    useEffect(() => {
        if (!isRevealed) {
            return;
        }

        const timeout = setTimeout(() => setIsRevealed(false), REVEAL_SECONDS * 1000);

        return () => clearTimeout(timeout);
    }, [isRevealed]);

    const className =
        "flex h-full min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 px-2 text-xs transition-colors hover:bg-muted/70 sm:text-sm";

    return (
        <div className="flex h-9 w-40 items-stretch bg-muted sm:w-48">
            {isRevealed ? (
                <Link
                    href={route("accounts.index", { type: "cash" })}
                    aria-label="Cash balance"
                    title="Cash accounts"
                    className={className}
                >
                    <RiCoinsLine className="size-4 shrink-0" />
                    <span className="animate-in truncate font-medium tabular-nums duration-300 fade-in slide-in-from-left-2">
                        {entries.length === 0 ? (
                            <Money amount={0} />
                        ) : (
                            entries.map(([currency, balance], index) => (
                                <span key={currency}>
                                    {index > 0 && " · "}
                                    <Money amount={Number(balance)} currency={currency} />
                                </span>
                            ))
                        )}
                    </span>
                </Link>
            ) : (
                <button
                    type="button"
                    aria-label="Show cash balance"
                    title="Show cash balance"
                    className={className}
                    onClick={() => setIsRevealed(true)}
                >
                    <RiCoinsLine className="size-4 shrink-0" />
                    <span className="truncate">Tap for balance</span>
                </button>
            )}
            <button
                type="button"
                aria-label={isHidden ? "Show amounts" : "Hide amounts"}
                aria-pressed={isHidden}
                title={isHidden ? "Show amounts" : "Hide amounts"}
                className="flex w-9 shrink-0 cursor-pointer items-center justify-center border-l border-background transition-colors hover:bg-muted/70"
                onClick={toggle}
            >
                {isHidden ? <RiEyeOffLine className="size-4" /> : <RiEyeLine className="size-4" />}
            </button>
        </div>
    );
};
