import { Palette, ShieldCheck, UserRound } from "lucide-react";

export const settingsLinks = [
    {
        title: "Profile",
        href: route("profile.edit"),
        icon: UserRound,
    },
    {
        title: "Security",
        href: route("security.edit"),
        icon: ShieldCheck,
    },
    {
        title: "Appearance",
        href: route("appearance.edit"),
        icon: Palette,
    },
];
