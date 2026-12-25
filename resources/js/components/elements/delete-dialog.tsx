import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import { useForm } from "@inertiajs/react";

import { RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const DeleteDialog = ({
    title,
    description,
    action,
    url,
    blocked = false,
    open,
    onOpenChange,
}: {
    title: string;
    description: string;
    action: string;
    url: string;
    blocked?: boolean;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}) => {
    const { delete: destroy, processing } = useForm({});

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {open === undefined && (
                <DialogTrigger
                    render={<Button className="cursor-pointer" variant="destructive" />}
                    aria-label="Delete"
                >
                    <RiDeleteBinLine className="size-4" />
                    <span className="hidden sm:inline">Delete</span>
                </DialogTrigger>
            )}
            <DialogContent>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>{description}</DialogDescription>
                <DialogFooter className="gap-2">
                    <DialogClose render={<Button className="cursor-pointer" variant="secondary" />}>
                        Cancel
                    </DialogClose>
                    <Button
                        className="cursor-pointer"
                        variant="destructive"
                        onClick={() => destroy(url, { onSuccess: () => onOpenChange?.(false) })}
                        disabled={processing || blocked}
                    >
                        {processing && <Spinner />}
                        {action}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
