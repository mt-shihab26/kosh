import type { TNotificationChannel, TNotificationType } from "@/types/utils";

import { useState } from "react";
import { router } from "@inertiajs/react";

import { Switch } from "@/components/ui/switch";

const channels: { value: TNotificationChannel; label: string }[] = [
    { value: "push", label: "Push" },
    { value: "email", label: "Email" },
];

export const NotificationTypes = ({
    groups,
}: {
    groups: {
        title: string;
        description: string | null;
        types: {
            value: TNotificationType | null;
            label: string;
            description: string;
            push: boolean | null;
            email: boolean;
        }[];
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
        <div className="space-y-8">
            {groups.map((group) => (
                <section key={group.title}>
                    <div className="flex items-end gap-2 pb-2">
                        <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-medium">{group.title}</h3>
                            {group.description !== null && (
                                <p className="text-sm text-muted-foreground">{group.description}</p>
                            )}
                        </div>
                        {channels.map((channel) => (
                            <span
                                key={channel.value}
                                className="w-14 text-center text-xs font-medium text-muted-foreground"
                            >
                                {channel.label}
                            </span>
                        ))}
                    </div>
                    <div className="divide-y border-y">
                        {group.types.map(({ value, ...type }) => (
                            <div key={type.label} className="flex items-center gap-2 py-3">
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm">{type.label}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {type.description}
                                    </p>
                                </div>
                                {channels.map((channel) => {
                                    const isOn = type[channel.value];

                                    return (
                                        <span
                                            key={channel.value}
                                            className="flex w-14 justify-center"
                                        >
                                            {isOn === null ? (
                                                <span className="text-sm text-muted-foreground">
                                                    <span aria-hidden>–</span>
                                                    <span className="sr-only">
                                                        {`${type.label}: no ${channel.label.toLowerCase()}`}
                                                    </span>
                                                </span>
                                            ) : (
                                                <Switch
                                                    className="cursor-pointer"
                                                    aria-label={`${type.label}: ${channel.label}`}
                                                    checked={isOn}
                                                    onCheckedChange={(isChecked) =>
                                                        value !== null &&
                                                        save(value, channel.value, isChecked)
                                                    }
                                                    disabled={isSaving || value === null}
                                                />
                                            )}
                                        </span>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
};
