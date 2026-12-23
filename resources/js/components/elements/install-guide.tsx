import { useInstallPrompt } from "@/hooks/use-install-prompt";

import { RiAddBoxLine, RiUpload2Line } from "@remixicon/react";
import { ResponsivePopup } from "@/components/elements/responsive-popup";

export const InstallGuide = () => {
    const { isGuideOpen, setGuideOpen } = useInstallPrompt();

    return (
        <ResponsivePopup open={isGuideOpen} onOpenChange={setGuideOpen} title="Install Kosh">
            <p className="text-sm text-muted-foreground">
                Add Kosh to your home screen to open it like any other app.
            </p>
            <ol className="flex flex-col divide-y border text-sm">
                <li className="flex items-center gap-3 p-3">
                    <RiUpload2Line className="size-5 shrink-0 text-primary" />
                    <span>
                        Tap <strong>Share</strong> in Safari. If you can't see it, open the ••• menu
                        first.
                    </span>
                </li>
                <li className="flex items-center gap-3 p-3">
                    <RiAddBoxLine className="size-5 shrink-0 text-primary" />
                    <span>
                        Choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                    </span>
                </li>
            </ol>
            <p className="text-sm text-muted-foreground">
                You'll log in once more the first time you open it.
            </p>
        </ResponsivePopup>
    );
};
