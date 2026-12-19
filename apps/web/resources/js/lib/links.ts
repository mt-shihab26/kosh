import {
    RiArrowLeftRightLine,
    RiBarChartGroupedLine,
    RiAttachment2,
    RiFileDownloadLine,
    RiFileUploadLine,
    RiFundsLine,
    RiGitRepositoryLine,
    RiHashtag,
    RiLayoutGridLine,
    RiLineChartLine,
    RiPieChartLine,
    RiPriceTag3Line,
    RiRepeatLine,
    RiShieldCheckLine,
    RiUserLine,
    RiWallet3Line,
} from "@remixicon/react";

export const mainLinks = [
    {
        title: "Dashboard",
        shortTitle: "Home",
        href: route("dashboard.index"),
        icon: RiLayoutGridLine,
    },
    {
        title: "Transactions",
        shortTitle: "Transactions",
        href: route("transactions.index"),
        icon: RiArrowLeftRightLine,
    },
];

export const planningLinks = [
    {
        title: "Budgets",
        href: route("budgets.index"),
        icon: RiFundsLine,
    },
    {
        title: "Recurring",
        href: route("recurring-transactions.index"),
        icon: RiRepeatLine,
    },
];

export const fileLinks = [
    {
        title: "Attachments",
        href: route("attachments.index"),
        icon: RiAttachment2,
    },
    {
        title: "Import",
        href: route("imports.index"),
        icon: RiFileUploadLine,
    },
    {
        title: "Export",
        href: route("exports.index"),
        icon: RiFileDownloadLine,
    },
];

export const reportLinks = [
    {
        title: "Categories",
        href: route("reports.categories.index"),
        icon: RiPieChartLine,
    },
    {
        title: "Net worth",
        href: route("reports.net-worth.index"),
        icon: RiLineChartLine,
    },
    {
        title: "Monthly comparison",
        href: route("reports.comparison.index"),
        icon: RiBarChartGroupedLine,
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
        group: "Personal",
        href: route("settings.profile.edit"),
        icon: RiUserLine,
    },
    {
        title: "Security",
        group: "Personal",
        href: route("settings.security.edit"),
        icon: RiShieldCheckLine,
    },
    {
        title: "Accounts",
        group: "Finance",
        href: route("accounts.index"),
        icon: RiWallet3Line,
    },
    {
        title: "Categories",
        group: "Finance",
        href: route("categories.index"),
        icon: RiPriceTag3Line,
    },
    {
        title: "Tags",
        group: "Finance",
        href: route("tags.index"),
        icon: RiHashtag,
    },
];
