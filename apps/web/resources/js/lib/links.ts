import {
    RiArrowLeftRightLine,
    RiGitRepositoryLine,
    RiLayoutGridLine,
    RiPaletteLine,
    RiPriceTag3Line,
    RiShieldCheckLine,
    RiUserLine,
    RiWallet3Line,
} from "@remixicon/react";

export const mainLinks = [
    {
        title: "Dashboard",
        href: route("dashboard.index"),
        icon: RiLayoutGridLine,
    },
    {
        title: "Accounts",
        href: route("accounts.index"),
        icon: RiWallet3Line,
    },
    {
        title: "Categories",
        href: route("categories.index"),
        icon: RiPriceTag3Line,
    },
    {
        title: "Transactions",
        href: route("transactions.index"),
        icon: RiArrowLeftRightLine,
    },
];

export const externalLinks = [
    {
        title: "Repository",
        href: "https://github.com/mt-shihab26/kosh",
        icon: RiGitRepositoryLine,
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
