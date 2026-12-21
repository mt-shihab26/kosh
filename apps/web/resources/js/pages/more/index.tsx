import { AppLayout } from "@/layouts/app-layout";
import { LinkSection } from "@/components/elements/link-section";
import { PageHeader } from "@/components/elements/page-header";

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

export const moneyLinks = [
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

export const personalLinks = [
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

export const settingsLinks = [
    ...personalLinks.map((link) => ({ ...link, group: "Personal" })),
    ...moneyLinks.map((link) => ({ ...link, group: "Finance" })),
];

export const navSections = [
    { title: "Money", links: moneyLinks },
    { title: "Planning", links: planningLinks },
    { title: "Reports", links: reportLinks },
    { title: "Files", links: fileLinks },
    { title: "Settings", links: personalLinks },
];

export const tabLinks = [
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

const More = () => {
    return (
        <AppLayout title="More" breadcrumbs={[{ title: "More", href: route("more.index") }]}>
            <PageHeader title="More" description="Every other page, one tap away" />
            <div className="grid gap-6 md:grid-cols-2">
                {navSections.map((section) => (
                    <LinkSection key={section.title} title={section.title} links={section.links} />
                ))}
            </div>
        </AppLayout>
    );
};

export default More;
