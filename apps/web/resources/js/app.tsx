import "@css/app.css";

import { createInertiaApp } from "@inertiajs/react";
import { env } from "./lib/env";
import { initializeTheme } from "@/hooks/use-appearance";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

void createInertiaApp({
    title: (title) => (title ? `${title} - ${env.APP_NAME}` : env.APP_NAME),
    strictMode: true,
    progress: { color: "var(--primary)" },
    withApp(app) {
        return (
            <TooltipProvider delay={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
});

if (env.DEV) {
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
