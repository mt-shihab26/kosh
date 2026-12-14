import { Palette, ShieldCheck, UserRound } from "lucide-react";
import type { TLink } from "@/types/utils";

export const settingsLinks: TLink[] = [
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
