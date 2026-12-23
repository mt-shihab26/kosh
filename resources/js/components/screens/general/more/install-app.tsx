import { useInstallPrompt } from "@/hooks/use-install-prompt";

import { RiArrowRightSLine, RiInstallLine } from "@remixicon/react";

export const InstallApp = () => {
    const { canInstall, install } = useInstallPrompt();

    if (!canInstall) {
        return null;
    }

    return (
        <section className="space-y-4">
            <h2 className="text-sm font-semibold">App</h2>
            <button
                type="button"
                onClick={install}
                className="flex h-12 w-full cursor-pointer items-center gap-3 border px-3 text-left text-sm transition-colors hover:bg-muted/50 active:bg-muted"
            >
                <RiInstallLine className="size-5 shrink-0 text-muted-foreground" />
                <span className="flex-1">Install app</span>
                <RiArrowRightSLine className="size-5 text-muted-foreground" />
            </button>
        </section>
    );
};
