import { router, usePage } from "@inertiajs/react";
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

        const undo = flash.undo;

        for (const type of ["success", "error", "warning", "info"] as const) {
            const message = flash[type];

            if (typeof message !== "string" || message.length === 0) {
                continue;
            }

            if (type === "success" && undo) {
                toast.success(message, {
                    duration: 8000,
                    action: {
                        label: "Undo",
                        onClick: () => router.post(undo, {}, { preserveScroll: true }),
                    },
                });
            } else {
                toast[type](message);
            }
        }
    }, [flash]);
};
