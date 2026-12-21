import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";

import { profileLinks } from "@/lib/links";
import { RiArrowLeftRightLine, RiLayoutGridLine } from "@remixicon/react";

import { Link } from "@inertiajs/react";

import { AppLogo } from "./app-logo";
import { NavFooter } from "./nav-footer";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";

const mainLinks = [
    { title: "Dashboard", href: route("dashboard.index"), icon: RiLayoutGridLine },
    { title: "Transactions", href: route("transactions.index"), icon: RiArrowLeftRightLine },
];

const externalLinks = profileLinks.find((section) => section.label === "External")?.links ?? [];

export const AppSidebar = () => {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            render={<Link href={route("dashboard.index")} prefetch />}
                        >
                            <AppLogo />
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainLinks} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter
                    items={externalLinks.map((link) => ({ ...link, title: link.label }))}
                    className="mt-auto"
                />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
};
