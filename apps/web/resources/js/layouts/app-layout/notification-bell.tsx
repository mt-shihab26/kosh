import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Link, router, usePage } from "@inertiajs/react";
import { formatRelativeTime } from "@/lib/formats";
import { cn } from "@/lib/utils";

import { RiNotification3Line } from "@remixicon/react";
import { Button } from "@/components/ui/button";

export const NotificationBell = () => {
    const { notifications } = usePage().props.shared;

    /**
     * Mark everything as read once the menu closes, so unread ones stay marked while they're being read.
     */
    const onOpenChange = (isOpen: boolean): void => {
        if (isOpen || notifications.unread === 0) {
            return;
        }

        router.post(route("notifications.read"), {}, { preserveScroll: true, preserveState: true });
    };

    return (
        <DropdownMenu onOpenChange={onOpenChange}>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon"
                        className="relative size-10 cursor-pointer"
                        aria-label={
                            notifications.unread > 0
                                ? `Notifications, ${notifications.unread} unread`
                                : "Notifications"
                        }
                    />
                }
            >
                <RiNotification3Line className="size-5 text-foreground" />
                {notifications.unread > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center bg-destructive px-1 text-[10px] leading-none font-semibold text-white tabular-nums">
                        {notifications.unread > 9 ? "9+" : notifications.unread}
                    </span>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80" align="end">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                {notifications.latest.length === 0 ? (
                    <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                        You're all caught up
                    </p>
                ) : (
                    <DropdownMenuGroup>
                        {notifications.latest.map((notification) => (
                            <DropdownMenuItem
                                key={notification.id}
                                className="cursor-pointer items-start"
                                render={
                                    notification.url ? <Link href={notification.url} /> : <div />
                                }
                            >
                                <span
                                    className={cn(
                                        "mt-1.5 size-2 shrink-0",
                                        notification.read_at === null
                                            ? "bg-destructive"
                                            : "bg-transparent",
                                    )}
                                />
                                <span className="flex min-w-0 flex-col gap-0.5">
                                    <span className="font-medium">{notification.title}</span>
                                    <span className="text-xs whitespace-normal text-muted-foreground">
                                        {notification.body}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {formatRelativeTime(notification.created_at)}
                                    </span>
                                </span>
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuGroup>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
