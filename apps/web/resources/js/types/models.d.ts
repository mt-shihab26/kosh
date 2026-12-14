import type { TAccountType, TCurrency, TTransactionType } from "./enums";

export type TUser = {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
};

export type TAccount = {
    id: string;
    user_id: string;
    name: string;
    type: TAccountType;
    opening_balance: string;
    currency: TCurrency;
    description: string | null;
    archived_at: string | null;
    created_at: string;
    updated_at: string;
};

export type TCategory = {
    id: string;
    user_id: string;
    category_id: string | null;
    name: string;
    description: string | null;
    archived_at: string | null;
    created_at: string;
    updated_at: string;
};

export type TTransaction = {
    id: string;
    user_id: string;
    account_id: string;
    category_id: string | null;
    transaction_id: string | null;
    type: TTransactionType;
    amount: string;
    occurred_at: string;
    description: string | null;
    created_at: string;
    updated_at: string;
};
