import { AppLayout } from "@/layouts/app-layout";
import { Heading } from "@/components/screens/settings/heading";

import { AppearanceTabs } from "@/components/screens/settings/appearance/appearance-tabs";
import { SettingsLayout } from "@/components/screens/settings/settings-layout";
import { HideAmountsInput } from "@/components/screens/settings/appearance/hide-amounts-input";

const Appearance = () => {
    return (
        <AppLayout
            title="Appearance settings"
            size="narrow"
            breadcrumbs={[
                {
                    title: "Appearance settings",
                    href: route("settings.appearance.edit"),
                },
            ]}
        >
            <SettingsLayout>
                <h1 className="sr-only">Appearance settings</h1>
                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="Appearance settings"
                        description="Update the appearance settings for your account"
                    />
                    <AppearanceTabs />
                    <HideAmountsInput />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
};

export default Appearance;
