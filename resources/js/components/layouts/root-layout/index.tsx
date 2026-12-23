import type { ReactNode } from "react";

import { useConnectionToast } from "@/hooks/use-connection-toast";
import { useFlashToast } from "@/hooks/use-flash-toast";

import { InstallGuide } from "@/components/elements/install-guide";
import { Toaster } from "@/components/elements/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

export const RootLayout = ({ children }: { children: ReactNode }) => {
    useFlashToast();
    useConnectionToast();

    return (
        <TooltipProvider delay={0}>
            {children}
            <InstallGuide />
            <Toaster />
        </TooltipProvider>
    );
};
