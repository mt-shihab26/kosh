import type {
    TAccountType,
    TBudgetPeriod,
    TColor,
    TCurrency,
    TFrequency,
    TFileCollection,
    TIcon,
    TTransactionType,
} from "./enums";

export type TUser = {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    hide_amounts: boolean;
    currency: TCurrency;
    auto_exchange_rates: boolean;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
};

export type TAccount = {
    id: string;
    user_id: string;
    name: string;
    color: TColor | null;
    icon: TIcon | null;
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
    color: TColor | null;
    icon: TIcon | null;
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
    recurring_transaction_id: string | null;
    type: TTransactionType;
    amount: string;
    exchange_rate: string | null;
    occurred_at: string;
    description: string | null;
    created_at: string;
    updated_at: string;
};

export type TRecurringTransaction = {
    id: string;
    user_id: string;
    account_id: string;
    category_id: string | null;
    type: TTransactionType;
    amount: string;
    description: string | null;
    frequency: TFrequency;
    interval: number;
    starts_on: string;
    next_on: string;
    ends_on: string | null;
    timezone: string;
    auto_create: boolean;
    due_at: string | null;
    archived_at: string | null;
    created_at: string;
    updated_at: string;
};

export type TBudget = {
    id: string;
    user_id: string;
    category_id: string;
    amount: string;
    period: TBudgetPeriod;
    currency: TCurrency;
    starts_on: string;
    archived_at: string | null;
    created_at: string;
    updated_at: string;
};

export type TBudgetProgress = {
    from: string;
    to: string;
    spent: string;
    remaining: string;
    percent: number;
};

export type TFile = {
    id: string;
    user_id: string;
    fileable_type: string;
    fileable_id: string;
    collection: TFileCollection;
    name: string;
    mime_type: string;
    extension: string;
    size: number;
    checksum: string;
    width: number | null;
    height: number | null;
    url: string;
    thumbnail_url: string;
    created_at: string;
    updated_at: string;
};

export type TTag = {
    id: string;
    user_id: string;
    name: string;
    color: TColor | null;
    description: string | null;
    created_at: string;
    updated_at: string;
};

export type TNotification = {
    id: string;
    title: string;
    body: string;
    url: string | null;
    read_at: string | null;
    created_at: string | null;
};
