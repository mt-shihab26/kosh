import type { ReactElement, ReactNode } from "react";

import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

import { RiCloseLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";

export const ResponsivePopup = ({
    open,
    onOpenChange,
    title,
    trigger,
    className,
    children,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    trigger?: ReactElement;
    className?: string;
    children: ReactNode;
}) => {
    const isMobile = useIsMobile();

    if (isMobile) {
        return (
            <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
                {trigger && <DrawerTrigger render={trigger} />}
                <DrawerContent>
                    <div className="flex shrink-0 items-center justify-between gap-4 px-4 pt-2">
                        <DrawerTitle>{title}</DrawerTitle>
                        <DrawerClose
                            render={
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    className="cursor-pointer bg-secondary"
                                />
                            }
                        >
                            <RiCloseLine />
                            <span className="sr-only">Close</span>
                        </DrawerClose>
                    </div>
                    <div
                        className={cn(
                            "flex min-h-0 flex-1 flex-col gap-4 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]",
                            className,
                        )}
                    >
                        {children}
                    </div>
                </DrawerContent>
            </Drawer>
        );
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {trigger && <DialogTrigger render={trigger} />}
            <DialogContent className={cn("flex max-h-[80dvh] flex-col gap-4", className)}>
                <DialogTitle>{title}</DialogTitle>
                {children}
            </DialogContent>
        </Dialog>
    );
};
