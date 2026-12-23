import logo from "@assets/logos/logo-mark.svg";

import { cn } from "@/lib/utils";

export const AppLogoIcon = ({ className }: { className?: string }) => {
    return (
        <span
            aria-hidden="true"
            className={cn("block bg-current mask-contain mask-center mask-no-repeat", className)}
            style={{ maskImage: `url("${logo}")` }}
        />
    );
};
