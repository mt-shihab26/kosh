import { AppLayout } from "@/layouts/app-layout";
import { SettingsLayout } from "@/components/screens/settings/settings-layout";
import { AppearanceTabs } from "@/components/elements/appearance-tabs";
import { Heading } from "@/components/elements/heading";

const Appearance = () => {
    return (
        <AppLayout
            title="Appearance settings"
            breadcrumbs={[
                {
                    title: "Appearance settings",
                    href: route("appearance.edit"),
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
                </div>
            </SettingsLayout>
        </AppLayout>
    );
};

export default Appearance;
