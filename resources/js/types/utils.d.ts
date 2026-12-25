import type { InertiaLinkProps } from "@inertiajs/react";
import type { RemixiconComponentType } from "@remixicon/react";

export type TLink = {
    title: string;
    href: NonNullable<InertiaLinkProps["href"]>;
    icon?: RemixiconComponentType | null;
    isActive?: boolean;
};

export type TNotificationType =
    | "budget_warning" //
    | "budget_exceeded"
    | "recurring_reminder"
    | "recurring_due"
    | "recurring_waiting"
    | "recurring_created"
    | "import_finished"
    | "import_failed"
    | "monthly_summary";

export type TNotificationChannel =
    | "push" //
    | "email";
