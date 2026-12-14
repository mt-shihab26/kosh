import type { TAccountType, TCurrency } from "./enums";

export type TAccountTypeOption = {
    value: TAccountType;
    label: string;
};

export type TCategoryOption = {
    value: string;
    label: string;
};

export type TCurrencyOption = {
    value: TCurrency;
    label: string;
};
