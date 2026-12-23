import type { UrlMethodPair } from "@inertiajs/core";

import { router } from "@inertiajs/react";
import { usePasskeyVerify } from "@laravel/passkeys/react";

import { RiKey2Line } from "@remixicon/react";
import { InputError } from "@/components/forms/input-error";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";

export const PasskeyVerify = ({
    routes,
    label,
    loadingLabel,
    separator,
    remember,
}: {
    routes?: {
        options: UrlMethodPair;
        submit: UrlMethodPair;
    };
    label?: string;
    loadingLabel?: string;
    separator?: string;
    remember?: boolean;
} = {}) => {
    const { verify, isLoading, error, isSupported } = usePasskeyVerify({
        remember,
        ...(routes && {
            routes: {
                options: routes.options.url,
                submit: routes.submit.url,
            },
        }),
        onSuccess: (response) => {
            router.visit(response.redirect ?? route("dashboard.index"));
        },
    });

    if (!isSupported) {
        return null;
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="grid gap-2">
                <Button
                    type="button"
                    variant="outline"
                    className="w-full cursor-pointer"
                    onClick={verify}
                    disabled={isLoading}
                >
                    {isLoading ? <Spinner /> : <RiKey2Line className="size-4.5" />}
                    {isLoading
                        ? (loadingLabel ?? "Authenticating...")
                        : (label ?? "Sign in with a passkey")}
                </Button>
                {error && <InputError message={error} className="text-center" />}
            </div>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <Separator className="w-full" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                        {separator ?? "Or continue with email"}
                    </span>
                </div>
            </div>
        </div>
    );
};
