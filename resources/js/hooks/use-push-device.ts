import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import { toast } from "sonner";

import { isIos, isStandalone } from "@/hooks/use-install-prompt";
import { startServiceWorker } from "@/lib/service-worker";

type TPushStatus = "loading" | "unsupported" | "needs-install" | "blocked" | "off" | "on";

const findSubscription = async (): Promise<PushSubscription | null> => {
    const registration = await navigator.serviceWorker.getRegistration();

    return (await registration?.pushManager.getSubscription()) ?? null;
};

const findStatus = async (isSubscribed: boolean): Promise<TPushStatus> => {
    if (isIos() && !isStandalone()) {
        return "needs-install";
    }

    if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
    ) {
        return "unsupported";
    }

    if (Notification.permission === "denied") {
        return "blocked";
    }

    return isSubscribed && (await findSubscription()) !== null ? "on" : "off";
};

const decodeKey = (key: string): Uint8Array<ArrayBuffer> => {
    const base64 = key.replaceAll("-", "+").replaceAll("_", "/");

    return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
};

const subscribe = async (pushKey: string): Promise<PushSubscription> => {
    await startServiceWorker();

    const { pushManager } = await navigator.serviceWorker.ready;
    const options = { userVisibleOnly: true, applicationServerKey: decodeKey(pushKey) };

    try {
        return await pushManager.subscribe(options);
    } catch (error) {
        const oldSubscription = await pushManager.getSubscription();

        if (!oldSubscription) {
            throw error;
        }

        await oldSubscription.unsubscribe();

        return pushManager.subscribe(options);
    }
};

export const usePushDevice = ({
    pushKey,
    isSubscribed,
}: {
    pushKey: string | null;
    isSubscribed: boolean;
}): {
    status: TPushStatus;
    isSaving: boolean;
    turnOn: () => Promise<void>;
    turnOff: () => Promise<void>;
} => {
    const [status, setStatus] = useState<TPushStatus>("loading");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        let isCurrent = true;

        const update = async (): Promise<void> => {
            const newStatus = await findStatus(isSubscribed).catch(() => "unsupported" as const);

            if (isCurrent) {
                setStatus(newStatus);
            }
        };

        void update();

        return () => {
            isCurrent = false;
        };
    }, [isSubscribed]);

    const turnOn = async (): Promise<void> => {
        if (pushKey === null) {
            return;
        }

        setIsSaving(true);

        try {
            const permission = await Notification.requestPermission();

            if (permission !== "granted") {
                setStatus(permission === "denied" ? "blocked" : "off");
                setIsSaving(false);

                return;
            }

            const subscription = await subscribe(pushKey);
            const { endpoint, keys } = subscription.toJSON();

            router.post(
                route("settings.notifications.device.store"),
                {
                    endpoint: endpoint ?? "",
                    public_key: keys?.p256dh ?? "",
                    auth_token: keys?.auth ?? "",
                    content_encoding: PushManager.supportedContentEncodings.includes("aes128gcm")
                        ? "aes128gcm"
                        : "aesgcm",
                },
                {
                    preserveScroll: true,
                    onSuccess: () => setStatus("on"),
                    onError: (errors) => {
                        toast.error(Object.values(errors)[0]);
                        void subscription.unsubscribe();
                    },
                    onFinish: () => setIsSaving(false),
                },
            );
        } catch (error) {
            console.error(error);
            toast.error("Push could not be turned on. Try again.");
            setIsSaving(false);
        }
    };

    const turnOff = async (): Promise<void> => {
        setIsSaving(true);

        const subscription = await findSubscription().catch(() => null);
        await subscription?.unsubscribe().catch(() => false);

        router.delete(route("settings.notifications.device.destroy"), {
            preserveScroll: true,
            onSuccess: () => setStatus("off"),
            onFinish: () => setIsSaving(false),
        });
    };

    return { status, isSaving, turnOn, turnOff };
};
