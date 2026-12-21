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
    label: string;
    href: string;
    icon: RemixiconComponentType;
};

export const mainLinks: TLink[] = [
    {
        label: "Dashboard",
        href: route("dashboard.index"),
        icon: RiLayoutGridLine,
    },
    {
        label: "Transactions",
        href: route("transactions.index"),
        icon: RiArrowLeftRightLine,
    },
];

export const planningLinks: TLink[] = [
    {
        label: "Budgets",
        href: route("budgets.index"),
        icon: RiFundsLine,
    },
    {
        label: "Recurring",
        href: route("recurring-transactions.index"),
        icon: RiRepeatLine,
    },
];

export const fileLinks: TLink[] = [
    {
        label: "Attachments",
        href: route("attachments.index"),
        icon: RiAttachment2,
    },
    {
        label: "Import",
        href: route("imports.index"),
        icon: RiFileUploadLine,
    },
    {
        label: "Export",
        href: route("exports.index"),
        icon: RiFileDownloadLine,
    },
];

export const reportLinks: TLink[] = [
    {
        label: "Categories",
        href: route("reports.categories.index"),
        icon: RiPieChartLine,
    },
    {
        label: "Net worth",
        href: route("reports.net-worth.index"),
        icon: RiLineChartLine,
    },
    {
        label: "Monthly comparison",
        href: route("reports.comparison.index"),
        icon: RiBarChartGroupedLine,
    },
];

export const externalLinks: TLink[] = [
    {
        label: "Repository",
        href: "https://github.com/mt-shihab26/kosh",
        icon: RiGitRepositoryLine,
    },
];

export const moneyLinks: TLink[] = [
    {
        label: "Accounts",
        href: route("accounts.index"),
        icon: RiWallet3Line,
    },
    {
        label: "Categories",
        href: route("categories.index"),
        icon: RiPriceTag3Line,
    },
    {
        label: "Tags",
        href: route("tags.index"),
        icon: RiHashtag,
    },
    {
        label: "Exchange rates",
        href: route("exchange-rates.index"),
        icon: RiExchangeDollarLine,
    },
    {
        label: "Trash",
        href: route("trash.index"),
        icon: RiDeleteBinLine,
    },
];

export const personalLinks: TLink[] = [
    {
        label: "Profile",
        href: route("settings.profile.edit"),
        icon: RiUserLine,
    },
    {
        label: "Security",
        href: route("settings.security.edit"),
        icon: RiShieldCheckLine,
    },
];

export const tabLinks: TLink[] = [
    ...mainLinks,
    {
        label: "Budgets",
        href: route("budgets.index"),
        icon: RiFundsLine,
    },
    {
        label: "More",
        href: route("more.index"),
        icon: RiMenuLine,
    },
];

type TLinkSection = {
    label: string;
    links: TLink[];
};

export const mainMenuLinks: TLinkSection[] = [
    { label: "Planning", links: planningLinks },
    { label: "Reports", links: reportLinks },
    { label: "Files", links: fileLinks },
];

export const settingsLinks: TLinkSection[] = [
    {
        label: "Personal",
        links: [
            {
                label: "Profile",
                href: route("settings.profile.edit"),
                icon: RiUserLine,
            },
            {
                label: "Security",
                href: route("settings.security.edit"),
                icon: RiShieldCheckLine,
            },
        ],
    },
    {
        label: "Finance",
        links: [
            {
                label: "Accounts",
                href: route("accounts.index"),
                icon: RiWallet3Line,
            },
            {
                label: "Categories",
                href: route("categories.index"),
                icon: RiPriceTag3Line,
            },
            {
                label: "Tags",
                href: route("tags.index"),
                icon: RiHashtag,
            },
            {
                label: "Exchange rates",
                href: route("exchange-rates.index"),
                icon: RiExchangeDollarLine,
            },
            {
                label: "Trash",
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
