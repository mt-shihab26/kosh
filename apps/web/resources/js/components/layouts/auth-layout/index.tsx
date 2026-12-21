import type { ReactNode } from "react";

import { Head, Link } from "@inertiajs/react";
import { AppLogoIcon } from "@/components/elements/app-logo-icon";

export const AuthLayout = ({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) => {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-background p-4 md:p-6">
            <Head title={title} />
            <div className="w-full max-w-sm">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-3">
                        <Link
                            href={route("home")}
                            className="flex flex-col items-center gap-2 font-medium"
                        >
                            <div className="flex h-9 w-9 items-center justify-center">
                                <AppLogoIcon className="size-9 fill-current text-primary" />
                            </div>
                            <span className="sr-only">{title}</span>
                        </Link>
                        <div className="flex flex-col gap-1 text-center">
                            <h1 className="text-xl font-medium">{title}</h1>
                            <p className="text-center text-sm text-muted-foreground">
                                {description}
                            </p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
};
