import type { TUser } from "@/types/models";

import { useInitials } from "@/hooks/use-initials";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const UserInfo = ({ user, showEmail = false }: { user: TUser; showEmail?: boolean }) => {
    const getInitials = useInitials();

    return (
        <>
            <Avatar className="h-8 w-8 overflow-hidden rounded-none after:rounded-none">
                <AvatarImage className="rounded-none" src={user.avatar} alt={user.name} />
                <AvatarFallback className="rounded-none bg-primary/10 text-primary dark:bg-primary/15">
                    {getInitials(user.name)}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                {showEmail && (
                    <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                )}
            </div>
        </>
    );
};
