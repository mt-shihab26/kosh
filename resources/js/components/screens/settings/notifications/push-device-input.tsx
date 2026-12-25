import { usePushDevice } from "@/hooks/use-push-device";

import { CheckboxInput } from "@/components/forms/checkbox-input";

const hints = {
    loading: "Shows notifications on this phone or computer, even when Kosh is closed.",
    on: "Shows notifications on this phone or computer, even when Kosh is closed.",
    off: "Shows notifications on this phone or computer, even when Kosh is closed.",
    unsupported: "This browser doesn't support push notifications.",
    "needs-install":
        "On an iPhone or iPad, add Kosh to your home screen first, then turn this on in the installed app. It needs iOS 16.4 or newer.",
    blocked:
        "Notifications from Kosh are blocked. Allow them in your browser's settings for this site, then reload the page.",
};

export const PushDeviceInput = ({
    pushKey,
    isSubscribed,
}: {
    pushKey: string | null;
    isSubscribed: boolean;
}) => {
    const { status, isSaving, turnOn, turnOff } = usePushDevice({ pushKey, isSubscribed });

    const canChange = pushKey !== null && (status === "on" || status === "off");

    return (
        <div className="flex flex-col gap-1">
            <CheckboxInput
                name="push_device"
                label="Push on this device"
                labelClassName="cursor-pointer"
                checked={status === "on"}
                onChange={(isOn) => void (isOn ? turnOn() : turnOff())}
                disabled={isSaving || !canChange}
            />
            <p className="pl-7 text-sm text-muted-foreground">
                {pushKey === null
                    ? "Push notifications aren't available right now."
                    : hints[status]}
            </p>
        </div>
    );
};
