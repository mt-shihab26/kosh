import "@css/app.css";

import { createInertiaApp } from "@inertiajs/react";
import { env } from "./lib/env";
import { initializeTheme } from "@/hooks/use-appearance";
import { initializeInstallPrompt } from "@/hooks/use-install-prompt";
import { initializeTimezone } from "@/lib/timezone";
import { registerServiceWorker } from "@/lib/service-worker";

import { RootLayout } from "@/components/layouts/root-layout";

void createInertiaApp({
    layout: () => RootLayout,
    title: (title) => (title ? `${title} - ${env.APP_NAME}` : env.APP_NAME),
    strictMode: true,
    progress: { color: "var(--primary)" },
});

if (env.DEV && env.IS_BROWSER) {
    const observer = new MutationObserver(() => {
        const iframe = document.querySelector(
            "#inertia-error-dialog iframe",
        ) as HTMLIFrameElement | null;
        if (iframe && iframe.getAttribute("sandbox") === "allow-scripts") {
            const content = iframe.srcdoc;
            iframe.setAttribute("sandbox", "allow-scripts allow-same-origin");
            iframe.srcdoc = content;
        }
    });
    observer.observe(document.body, { childList: true });
}

initializeTheme();
initializeTimezone();
initializeInstallPrompt();
registerServiceWorker();
