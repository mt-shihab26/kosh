import { RiBookOpenLine, RiGitRepositoryLine, RiLayoutGridLine, RiPaletteLine, RiShieldCheckLine, RiUserLine } from "@remixicon/react";

export const mainLinks = [
    {
        title: "Dashboard",
        href: route("dashboard"),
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
        href: route("profile.edit"),
        icon: RiUserLine,
    },
    {
        title: "Security",
        href: route("security.edit"),
        icon: RiShieldCheckLine,
    },
    {
        title: "Appearance",
        href: route("appearance.edit"),
        icon: RiPaletteLine,
    },
];
