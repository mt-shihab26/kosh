import {
    RiDeleteBinLine,
    RiExchangeDollarLine,
    RiHashtag,
    RiPriceTag3Line,
    RiShieldCheckLine,
    RiUserLine,
    RiWallet3Line,
} from "@remixicon/react";

export const settingsLinks = [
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
