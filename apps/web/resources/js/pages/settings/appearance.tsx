import { Head } from "@inertiajs/react";
import { AppLayout } from "@/layouts/app-layout";
import { SettingsLayout } from "@/layouts/settings/layout";
import { AppearanceTabs } from "@/components/elements/appearance-tabs";
import { Heading } from "@/components/elements/heading";

const Appearance = () => {
    return (
        <>
            <Head title="Appearance settings" />

            <h1 className="sr-only">Appearance settings</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Appearance settings"
                    description="Update the appearance settings for your account"
                />
                <AppearanceTabs />
            </div>
        </>
    );
};

Appearance.layout = [
    [
        AppLayout,
        {
            breadcrumbs: [
                {
                    title: "Appearance settings",
                    href: route("appearance.edit"),
                },
            ],
        },
    ],
    SettingsLayout,
];

export default Appearance;
