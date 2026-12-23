import { env } from "@/lib/env";

export const registerServiceWorker = (): void => {
    if (!env.PROD || !env.IS_BROWSER || !("serviceWorker" in navigator)) {
        return;
    }

    window.addEventListener("load", () => {
        navigator.serviceWorker
            .register("/sw.js", { updateViaCache: "none" })
            .catch((error: unknown) => console.error(error));
    });
};
