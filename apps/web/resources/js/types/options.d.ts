import type { TAccountType, TCurrency, TTransactionType } from "./enums";

export type TAccountTypeOption = {
    value: TAccountType;
    label: string;
};

export type TAccountOption = {
    value: string;
    label: string;
    currency: TCurrency;
    archived: boolean;
};

export type TCategoryOption = {
    value: string;
    label: string;
    name: string;
    parent: string | null;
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
