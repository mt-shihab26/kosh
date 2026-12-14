import { usePage } from "@inertiajs/react";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

export const useFlashToast = (): void => {
    const { flash } = usePage().props.shared;

    const lastFlash = useRef<typeof flash | null>(null);

    useEffect(() => {
        if (!flash || lastFlash.current === flash) {
            return;
        }

        lastFlash.current = flash;

        for (const type of ["success", "error", "warning", "info"] as const) {
            const message = flash[type];

            if (typeof message === "string" && message.length > 0) {
                toast[type](message);
            }
        }
    }, [flash]);
};
