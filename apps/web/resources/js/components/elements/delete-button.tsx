import { router } from "@inertiajs/react";
import { useState } from "react";

import { RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const DeleteButton = ({ url }: { url: string }) => {
    const [processing, setProcessing] = useState(false);

    return (
        <Button
            className="cursor-pointer"
            variant="destructive"
            aria-label="Delete"
            disabled={processing}
            onClick={() =>
                router.delete(url, {
                    onStart: () => setProcessing(true),
                    onFinish: () => setProcessing(false),
                })
            }
        >
            {processing ? <Spinner /> : <RiDeleteBinLine className="size-4" />}
            <span className="hidden sm:inline">Delete</span>
        </Button>
    );
};
