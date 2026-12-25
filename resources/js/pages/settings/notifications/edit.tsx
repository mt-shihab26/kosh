import type { ComponentProps } from "react";

import { AppLayout } from "@/components/layouts/app-layout";
import { NotificationTypes } from "@/components/screens/settings/notifications/notification-types";
import { PushDeviceInput } from "@/components/screens/settings/notifications/push-device-input";
import { Heading } from "@/components/screens/settings/shared/heading";
import { SettingsLayout } from "@/components/screens/settings/settings-layout";

const NotificationsEdit = ({
    groups,
    pushKey,
    isDeviceSubscribed,
}: {
    pushKey: string | null;
    isDeviceSubscribed: boolean;
} & ComponentProps<typeof NotificationTypes>) => {
    return (
        <AppLayout
            title="Notifications"
            breadcrumbs={[{ title: "Notifications", href: route("settings.notifications.edit") }]}
        >
            <SettingsLayout>
                <h1 className="sr-only">Notifications</h1>

                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="This device"
                        description="Turn push on for each phone or computer you want it on"
                    />
                    <PushDeviceInput pushKey={pushKey} isSubscribed={isDeviceSubscribed} />
                </div>

                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="What to send"
                        description="Choose what you get as a push and by email. Amounts are left out when you hide them in Currency."
                    />
                    <NotificationTypes groups={groups} />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
};

export default NotificationsEdit;
