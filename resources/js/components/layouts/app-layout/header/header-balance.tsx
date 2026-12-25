import type { TCurrency } from "@/types/enums";

import { useEffect, useState } from "react";

import { RiCoinsLine } from "@remixicon/react";
import { Money } from "@/components/elements/money";

const REVEAL_SECONDS = 5;

export const HeaderBalance = ({ balance }: { balance: Partial<Record<TCurrency, string>> }) => {
    const entries = Object.entries(balance) as [TCurrency, string][];

    const [isRevealed, setIsRevealed] = useState(false);

    useEffect(() => {
        if (!isRevealed) {
            return;
        }

        const timeout = setTimeout(() => setIsRevealed(false), REVEAL_SECONDS * 1000);

        return () => clearTimeout(timeout);
    }, [isRevealed]);

    const className =
        "flex h-full min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 px-2 text-sm sm:px-3 hover:bg-primary/15";

    return (
        <div className="flex h-9 w-full max-w-40 items-stretch bg-primary/10 text-primary sm:w-48 sm:max-w-none">
            <button
                type="button"
                aria-label={isRevealed ? "Hide cash balance" : "Show cash balance"}
                title={isRevealed ? "Hide cash balance" : "Show cash balance (cash accounts only)"}
                className={className}
                onClick={() => setIsRevealed((revealed) => !revealed)}
            >
                <RiCoinsLine className="size-4 shrink-0" />
                {isRevealed ? (
                    <span className="truncate font-medium tabular-nums">
                        <span className="sr-only">Cash: </span>
                        {entries.length === 0 ? (
                            <Money amount={0} />
                        ) : (
                            entries.map(([currency, amount], index) => (
                                <span key={currency}>
                                    {index > 0 && " · "}
                                    <Money amount={Number(amount)} currency={currency} />
                                </span>
                            ))
                        )}
                    </span>
                ) : (
                    <>
                        <span className="truncate max-[359px]:sr-only sm:hidden">Cash</span>
                        <span className="hidden truncate sm:inline">Tap for cash</span>
                    </>
                )}
            </button>
        </div>
    );
};
