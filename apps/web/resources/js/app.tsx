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

initializeTheme();
