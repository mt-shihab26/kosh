import type { InertiaLinkProps } from "@inertiajs/react";
import type { RemixiconComponentType } from "@remixicon/react";

export type TLink = {
    title: string;
    href: NonNullable<InertiaLinkProps["href"]>;
    icon?: RemixiconComponentType | null;
    isActive?: boolean;
};
