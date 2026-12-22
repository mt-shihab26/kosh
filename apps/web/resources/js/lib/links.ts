import {
    RiBarChartGroupedLine,
    RiDeleteBinLine,
    RiArrowLeftRightLine,
    RiAttachment2,
    RiFileDownloadLine,
    RiFileUploadLine,
    RiGitRepositoryLine,
    RiExchangeDollarLine,
    RiFundsLine,
    RiHashtag,
    RiLineChartLine,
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

export const profileLinks = [
    {
        label: "Internal",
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
        label: "External",
        links: [
            {
                label: "Repository",
                href: "https://github.com/mt-shihab26/kosh",
                icon: RiGitRepositoryLine,
            },
        ],
    },
];

type TLinkSection = {
    label: string;
    links: TLink[];
};

export const mainMenuLinks: TLinkSection[] = [
    {
        label: "Tracking",
        links: [
            {
                label: "Transactions",
                href: route("transactions.index"),
                icon: RiArrowLeftRightLine,
            },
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
        ],
    },
    {
        label: "Reports",
        links: [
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
        ],
    },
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
                label: "Currency",
                href: route("currency.edit"),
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
    label?: string;
    links: TLinkSection[];
};

export const moreLinks: TMoreLink[] = [
    {
        links: mainMenuLinks,
    },
    {
        label: "Settings",
        links: settingsLinks,
    },
];
