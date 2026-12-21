import {
    RiArrowLeftRightLine,
    RiBarChartGroupedLine,
    RiDeleteBinLine,
    RiAttachment2,
    RiFileDownloadLine,
    RiFileUploadLine,
    RiFundsLine,
    RiGitRepositoryLine,
    RiExchangeDollarLine,
    RiHashtag,
    RiLayoutGridLine,
    RiLineChartLine,
    RiMenuLine,
    RiPieChartLine,
    RiPriceTag3Line,
    RiRepeatLine,
    RiShieldCheckLine,
    RiUserLine,
    RiWallet3Line,
} from "@remixicon/react";

import type { RemixiconComponentType } from "@remixicon/react";

type TLink = {
    title: string;
    shortTitle?: string;
    href: string;
    icon: RemixiconComponentType;
};

export const mainLinks: TLink[] = [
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

export const planningLinks: TLink[] = [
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

export const fileLinks: TLink[] = [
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

export const reportLinks: TLink[] = [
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

export const externalLinks: TLink[] = [
    {
        title: "Repository",
        href: "https://github.com/mt-shihab26/kosh",
        icon: RiGitRepositoryLine,
    },
];

export const moneyLinks: TLink[] = [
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
        title: "Tags",
        href: route("tags.index"),
        icon: RiHashtag,
    },
    {
        title: "Exchange rates",
        href: route("exchange-rates.index"),
        icon: RiExchangeDollarLine,
    },
    {
        title: "Trash",
        href: route("trash.index"),
        icon: RiDeleteBinLine,
    },
];

export const personalLinks: TLink[] = [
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
];

export const tabLinks: TLink[] = [
    ...mainLinks,
    {
        title: "Budgets",
        shortTitle: "Budgets",
        href: route("budgets.index"),
        icon: RiFundsLine,
    },
    {
        title: "More",
        shortTitle: "More",
        href: route("more.index"),
        icon: RiMenuLine,
    },
];

type TLinkSection = {
    title: string;
    links: TLink[];
};

export const mainMenuLinks: TLinkSection[] = [
    { title: "Planning", links: planningLinks },
    { title: "Reports", links: reportLinks },
    { title: "Files", links: fileLinks },
];

export const settingsLinks: TLinkSection[] = [
    {
        title: "Personal",
        links: [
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
        ],
    },
    {
        title: "Finance",
        links: [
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
                title: "Tags",
                href: route("tags.index"),
                icon: RiHashtag,
            },
            {
                title: "Exchange rates",
                href: route("exchange-rates.index"),
                icon: RiExchangeDollarLine,
            },
            {
                title: "Trash",
                href: route("trash.index"),
                icon: RiDeleteBinLine,
            },
        ],
    },
];

type TMoreLink = {
    label: string;
    links: TLinkSection[];
};

export const moreLinks: TMoreLink[] = [
    {
        label: "Main menu",
        links: mainMenuLinks,
    },
    {
        label: "Settings",
        links: settingsLinks,
    },
];
