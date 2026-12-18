import { Link } from "@inertiajs/react";
import { RiAddLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";

export const QuickAddButton = () => {
    if (route().current("*.create") || route().current("*.edit")) {
        return null;
    }

    const accountId = route().current("accounts.show") ? route().params.account : undefined;

    return (
        <>
            <div className="h-20 md:hidden" aria-hidden />
            <Button
                className="fixed right-4 bottom-4 z-40 size-14 cursor-pointer rounded-full shadow-lg md:hidden"
                size="icon"
                aria-label="New transaction"
                nativeButton={false}
                render={
                    <Link href={route("transactions.create", accountId ? { account: accountId } : {})} />
                }
            >
                <RiAddLine className="size-6" />
            </Button>
        </>
    );
};
