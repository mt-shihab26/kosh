import type { TAccountType } from "./enums";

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
    category?: TCategory | null;
    categories?: TCategory[];
    categories_count?: number;
};
