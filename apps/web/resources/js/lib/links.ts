import type { TLink } from "@/types/utils";

export const settingsLinks: TLink[] = [
    {
        title: "Profile",
        href: route("profile.edit"),
        icon: null,
    },
    {
        title: "Security",
        href: route("security.edit"),
        icon: null,
    },
    {
        title: "Appearance",
        href: route("appearance.edit"),
        icon: null,
    },
];
