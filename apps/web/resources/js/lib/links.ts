import { RiBookOpenLine, RiGitRepositoryLine, RiLayoutGridLine, RiPaletteLine, RiShieldCheckLine, RiUserLine } from "@remixicon/react";

export const mainLinks = [
    {
        title: "Dashboard",
        href: route("dashboard.index"),
        icon: RiLayoutGridLine,
    },
];

export const externalLinks = [
    {
        title: "Repository",
        href: "https://github.com/laravel/react-starter-kit",
        icon: RiGitRepositoryLine,
    },
    {
        title: "Documentation",
        href: "https://laravel.com/docs/starter-kits#react",
        icon: RiBookOpenLine,
    },
];

export const settingsLinks = [
    {
        title: "Profile",
        href: route("settings.profile.edit"),
        icon: RiUserLine,
    },
    {
        title: "Security",
        href: route("settings.security.edit"),
        icon: RiShieldCheckLine,
    },
    {
        title: "Appearance",
        href: route("settings.appearance.edit"),
        icon: RiPaletteLine,
    },
];
