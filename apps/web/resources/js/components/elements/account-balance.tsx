import type { TAccountType, TCurrency } from "@/types/enums";

import { Money } from "@/components/elements/money";

const LIABILITY_TYPES: TAccountType[] = ["credit_card", "loan"];

export const isLiability = (type: TAccountType): boolean => LIABILITY_TYPES.includes(type);

export const AccountBalance = ({
    type,
    amount,
    currency,
}: {
    type: TAccountType;
    amount: number;
    currency: TCurrency;
}) => {
    if (isLiability(type) && amount < 0) {
        return (
            <>
                Owed <Money amount={-amount} currency={currency} />
            </>
        );
    }

    return <Money amount={amount} currency={currency} />;
};
