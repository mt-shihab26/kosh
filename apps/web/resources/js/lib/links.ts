import { BookOpen, FolderGit2, LayoutGrid, Palette, ShieldCheck, UserRound } from "lucide-react";

export const mainLinks = [
    {
        title: "Dashboard",
        href: route("dashboard"),
        icon: LayoutGrid,
    },
];

export const externalLinks = [
    {
        title: "Repository",
        href: "https://github.com/laravel/react-starter-kit",
        icon: FolderGit2,
    },
    {
        title: "Documentation",
        href: "https://laravel.com/docs/starter-kits#react",
        icon: BookOpen,
    },
];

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
