import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useSidebar } from "@/components/ui/sidebar";
import { usePage } from "@inertiajs/react";
import { useIsMobile } from "@/hooks/use-mobile";

import { RiExpandUpDownLine } from "@remixicon/react";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

import { UserInfo } from "./user-info";
import { UserMenuContent } from "./user-menu-content";

export const NavUser = () => {
    const { auth } = usePage().props.shared;
    const { state } = useSidebar();

    const isMobile = useIsMobile();

    if (!auth.user) {
        return null;
    }

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <SidebarMenuButton
                                size="lg"
                                className="group cursor-pointer text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent"
                                data-test="sidebar-menu-button"
                            />
                        }
                    >
                        <UserInfo user={auth.user} />
                        <RiExpandUpDownLine className="ml-auto size-4.5" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
                        align="end"
                        side={isMobile ? "bottom" : state === "collapsed" ? "left" : "bottom"}
                    >
                        <UserMenuContent user={auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
};
