import type { RemixiconComponentType } from "@remixicon/react";

import { cn } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { RiMore2Line } from "@remixicon/react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

type TAction = {
    label: string;
    icon: RemixiconComponentType;
    href?: string;
    onClick?: () => void;
    isDestructive?: boolean;
};

export const ActionsMenu = ({
    actions,
    className,
}: {
    actions: TAction[];
    className?: string;
}) => {
    const items = actions.filter((action) => !action.isDestructive);
    const destructive = actions.filter((action) => action.isDestructive);

    const renderItem = (action: TAction) => (
        <DropdownMenuItem
            key={action.label}
            className="cursor-pointer"
            variant={action.isDestructive ? "destructive" : "default"}
            onClick={action.onClick}
            render={action.href ? <Link href={action.href} /> : undefined}
        >
            <action.icon className="size-4" />
            {action.label}
        </DropdownMenuItem>
    );

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        className={cn("w-10 cursor-pointer px-0", className)}
                        variant="outline"
                        aria-label="More actions"
                    />
                }
            >
                <RiMore2Line className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-48" align="end">
                {items.map(renderItem)}
                {items.length > 0 && destructive.length > 0 && <DropdownMenuSeparator />}
                {destructive.map(renderItem)}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
