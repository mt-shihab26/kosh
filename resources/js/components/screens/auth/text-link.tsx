import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

import { Link } from "@inertiajs/react";

export const TextLink = ({ className = "", children, ...props }: ComponentProps<typeof Link>) => {
    return (
        <Link
            className={cn(
                "text-primary underline decoration-primary/40 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current!",
                className,
            )}
            {...props}
        >
            {children}
        </Link>
    );
};
