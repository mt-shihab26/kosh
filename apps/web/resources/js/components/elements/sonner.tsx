import type { CSSProperties } from "react";

import { Toaster as Sonner, type ToasterProps } from "sonner";
import { useAppearance } from "@/hooks/use-appearance";

import {
    RiCheckboxCircleFill,
    RiCloseCircleLine,
    RiErrorWarningLine,
    RiInformationLine,
    RiLoaderLine,
} from "@remixicon/react";

const tint = (color: string): string => `color-mix(in oklab, var(${color}) 12%, var(--popover))`;
const edge = (color: string): string => `color-mix(in oklab, var(${color}) 50%, transparent)`;

export const Toaster = (props: ToasterProps) => {
    const { resolvedAppearance } = useAppearance();

    return (
        <Sonner
            theme={resolvedAppearance}
            className="toaster group"
            richColors
            icons={{
                success: <RiCheckboxCircleFill className="size-4 text-success" />,
                info: <RiInformationLine className="size-4 text-info" />,
                warning: <RiErrorWarningLine className="size-4 text-warning" />,
                error: <RiCloseCircleLine className="size-4 text-destructive" />,
                loading: <RiLoaderLine className="size-4 animate-spin" />,
            }}
            style={
                {
                    "--normal-bg": "var(--popover)",
                    "--normal-text": "var(--popover-foreground)",
                    "--normal-border": "var(--border)",
                    "--border-radius": "var(--radius)",
                    "--success-bg": tint("--success"),
                    "--success-border": edge("--success"),
                    "--success-text": "var(--popover-foreground)",
                    "--info-bg": tint("--info"),
                    "--info-border": edge("--info"),
                    "--info-text": "var(--popover-foreground)",
                    "--warning-bg": tint("--warning"),
                    "--warning-border": edge("--warning"),
                    "--warning-text": "var(--popover-foreground)",
                    "--error-bg": tint("--destructive"),
                    "--error-border": edge("--destructive"),
                    "--error-text": "var(--popover-foreground)",
                } as CSSProperties
            }
            toastOptions={{
                classNames: {
                    toast: "cn-toast",
                },
            }}
            {...props}
        />
    );
};
