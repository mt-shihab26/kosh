import type {
    TAccountType,
    TBudgetPeriod,
    TColor,
    TCurrency,
    TFrequency,
    TIcon,
    TTransactionType,
} from "./enums";

export type TAccountTypeOption = {
    value: TAccountType;
    label: string;
};

export type TAccountOption = {
    value: string;
    label: string;
    currency: TCurrency;
    color: TColor | null;
    icon: TIcon | null;
    logo: string | null;
    archived: boolean;
};

export type TCategoryOption = {
    value: string;
    label: string;
    name: string;
    parent: string | null;
    color: TColor | null;
    icon: TIcon | null;
    logo: string | null;
    archived: boolean;
};

export type TCurrencyOption = {
    value: TCurrency;
    label: string;
};

export type TTransactionTypeOption = {
    value: TTransactionType | "transfer";
    label: string;
};

export type TTagOption = {
    value: string;
    label: string;
    color: TColor | null;
};

export type TFrequencyOption = {
    value: TFrequency;
    label: string;
};

export type TBudgetPeriodOption = {
    value: TBudgetPeriod;
    label: string;
};
