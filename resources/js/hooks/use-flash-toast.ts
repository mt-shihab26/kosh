import { router } from "@inertiajs/react";
import { useEffect } from "react";
import { toast } from "sonner";

export const useFlashToast = (): void => {
    useEffect(() => {
        return router.on("flash", ({ detail: { flash } }) => {
            for (const type of ["success", "error", "warning", "info"] as const) {
                const message = flash[type];

                if (message) {
                    toast[type](message);
                }
            }
        });
    }, []);
};
