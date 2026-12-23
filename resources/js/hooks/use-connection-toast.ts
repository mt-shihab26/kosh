import { router } from "@inertiajs/react";
import { useEffect } from "react";
import { toast } from "sonner";

export const useConnectionToast = (): void => {
    useEffect(() => {
        let isVisiting = false;

        const removeListeners = [
            router.on("start", () => {
                isVisiting = true;
            }),
            router.on("finish", () => {
                isVisiting = false;
            }),
            router.on("networkError", () => {
                if (isVisiting) {
                    toast.error("Couldn't connect. Check your connection and try again.", {
                        id: "connection",
                    });
                }
            }),
        ];

        return () => removeListeners.forEach((removeListener) => removeListener());
    }, []);
};
