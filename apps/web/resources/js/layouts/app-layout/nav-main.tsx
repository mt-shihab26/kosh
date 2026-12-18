import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";

import type { TLink } from "@/types/utils";

import { useCurrentUrl } from "@/hooks/use-current-url";
import { NavIcon } from "./nav-icon";

import { Link } from "@inertiajs/react";

export const NavMain = ({ items }: { items: TLink[] }) => {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            isActive={isCurrentOrParentUrl(item.href)}
                            tooltip={{ children: item.title }}
                            render={<Link href={item.href} prefetch />}
                        >
                            {item.icon && (
                                <NavIcon
                                    icon={item.icon}
                                    className="size-6 group-data-active/menu-button:bg-primary group-data-active/menu-button:text-primary-foreground group-data-[collapsible=icon]:-m-1"
                                />
                            )}
                            <span>{item.title}</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
};
