import type { ReactNode } from "react";

import { useFlashToast } from "@/hooks/use-flash-toast";

import { Toaster } from "@/components/elements/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

export const RootLayout = ({ children }: { children: ReactNode }) => {
    useFlashToast();

    return (
        <TooltipProvider delay={0}>
            {children}
            <Toaster />
        </TooltipProvider>
    );
};
