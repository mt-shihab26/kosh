import { env } from "@/lib/env";

export const startServiceWorker = (): Promise<ServiceWorkerRegistration> =>
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });

export const registerServiceWorker = (): void => {
    if (!env.PROD || !env.IS_BROWSER || !("serviceWorker" in navigator)) {
        return;
    }

    window.addEventListener("load", () => {
        startServiceWorker().catch((error: unknown) => console.error(error));
    });
};
