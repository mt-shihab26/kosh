import type { TNotificationChannel, TNotificationType } from "@/types/enums";

import { useState } from "react";
import { router } from "@inertiajs/react";

import { Switch } from "@/components/ui/switch";

const channels: { value: TNotificationChannel; label: string }[] = [
    { value: "push", label: "Push" },
    { value: "email", label: "Email" },
];

export const NotificationTypes = ({
    types,
}: {
    types: {
        value: TNotificationType;
        label: string;
        description: string;
        push: boolean;
        email: boolean;
    }[];
}) => {
    const [isSaving, setIsSaving] = useState(false);

    const save = (type: TNotificationType, channel: TNotificationChannel, isOn: boolean): void => {
        router.patch(
            route("settings.notifications.update"),
            { type, channel, is_on: isOn },
            {
                preserveScroll: true,
                onStart: () => setIsSaving(true),
                onFinish: () => setIsSaving(false),
            },
        );
    };

    return (
        <div className="divide-y border-y">
            <div className="flex items-center gap-2 py-2 text-xs font-medium text-muted-foreground">
                <span className="flex-1">Notification</span>
                {channels.map((channel) => (
                    <span key={channel.value} className="w-14 text-center">
                        {channel.label}
                    </span>
                ))}
            </div>
            {types.map((type) => (
                <div key={type.value} className="flex items-center gap-2 py-3">
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{type.label}</p>
                        <p className="text-sm text-muted-foreground">{type.description}</p>
                    </div>
                    {channels.map((channel) => (
                        <span key={channel.value} className="flex w-14 justify-center">
                            <Switch
                                className="cursor-pointer"
                                aria-label={`${type.label}: ${channel.label}`}
                                checked={type[channel.value]}
                                onCheckedChange={(isOn) => save(type.value, channel.value, isOn)}
                                disabled={isSaving}
                            />
                        </span>
                    ))}
                </div>
            ))}
        </div>
    );
};
