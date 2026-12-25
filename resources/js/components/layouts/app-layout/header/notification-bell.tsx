import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useState } from "react";
import { router } from "@inertiajs/react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useShared } from "@/hooks/use-shared";
import { formatRelativeTime } from "@/lib/formats";
import { cn } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { RiNotification3Line, RiNotificationOffLine } from "@remixicon/react";
import { ResponsivePopup } from "@/components/elements/responsive-popup";
import { Button } from "@/components/ui/button";

export const NotificationBell = () => {
    const { notifications } = useShared();
    const isMobile = useIsMobile();
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    const markAsRead = (isOpen: boolean): void => {
        if (isOpen || notifications.unread === 0) {
            return;
        }

        router.post(route("notifications.read"), {}, { preserveScroll: true, preserveState: true });
    };

    const label =
        notifications.unread > 0
            ? `Notifications, ${notifications.unread} unread`
            : "Notifications";

    const icon = (
        <>
            <RiNotification3Line className="size-5 text-foreground" />
            {notifications.unread > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center bg-destructive px-1 text-[10px] leading-none font-semibold text-white tabular-nums dark:text-background">
                    {notifications.unread > 9 ? "9+" : notifications.unread}
                </span>
            )}
        </>
    );

    if (isMobile) {
        return (
            <>
                <Button
                    variant="ghost"
                    size="icon"
                    className="relative size-9 cursor-pointer"
                    aria-label={label}
                    onClick={() => setIsSheetOpen(true)}
                >
                    {icon}
                </Button>
                <ResponsivePopup
                    open={isSheetOpen}
                    onOpenChange={(isOpen) => {
                        setIsSheetOpen(isOpen);
                        markAsRead(isOpen);
                    }}
                    title="Notifications"
                    className="max-h-[75dvh] gap-0 overflow-y-auto px-0 pt-2"
                >
                    {notifications.latest.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 px-4 py-12 text-center text-sm text-muted-foreground">
                            <RiNotificationOffLine className="size-8" />
                            You're all caught up
                        </div>
                    ) : (
                        <div className="flex flex-col divide-y border-y">
                            {notifications.latest.map((notification) => {
                                const content = (
                                    <>
                                        <span
                                            className={cn(
                                                "mt-1.5 size-2 shrink-0",
                                                notification.read_at === null
                                                    ? "bg-primary"
                                                    : "bg-transparent",
                                            )}
                                        />
                                        <span className="flex min-w-0 flex-1 flex-col gap-1">
                                            <span className="flex items-baseline justify-between gap-3">
                                                <span className="font-medium">
                                                    {notification.title}
                                                </span>
                                                <span className="shrink-0 text-xs text-muted-foreground">
                                                    {formatRelativeTime(notification.created_at)}
                                                </span>
                                            </span>
                                            <span className="text-sm text-muted-foreground">
                                                {notification.body}
                                            </span>
                                        </span>
                                    </>
                                );

                                return notification.url ? (
                                    <Link
                                        key={notification.id}
                                        href={route("notifications.show", notification.id)}
                                        onClick={() => setIsSheetOpen(false)}
                                        className="flex cursor-pointer items-start gap-3 px-4 py-3.5 transition-colors active:bg-muted"
                                    >
                                        {content}
                                    </Link>
                                ) : (
                                    <div
                                        key={notification.id}
                                        className="flex items-start gap-3 px-4 py-3.5"
                                    >
                                        {content}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </ResponsivePopup>
            </>
        );
    }

    return (
        <DropdownMenu
            onOpenChange={(isOpen, { reason }) => reason !== "item-press" && markAsRead(isOpen)}
        >
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon"
                        className="relative size-9 cursor-pointer sm:size-10"
                        aria-label={label}
                    />
                }
            >
                {icon}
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
                                    notification.url ? (
                                        <Link href={route("notifications.show", notification.id)} />
                                    ) : (
                                        <div />
                                    )
                                }
                            >
                                <span
                                    className={cn(
                                        "mt-1.5 size-2 shrink-0",
                                        notification.read_at === null
                                            ? "bg-primary"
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
