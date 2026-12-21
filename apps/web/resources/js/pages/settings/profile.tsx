import type { TCurrency } from "@/types/enums";
import type { TCurrencyOption } from "@/types/options";

import { useForm, usePage } from "@inertiajs/react";

import { Link } from "@inertiajs/react";
import { AppLayout } from "@/components/layouts/app-layout";
import { Form } from "@/components/forms/form";
import { TextInput } from "@/components/forms/text-input";
import { PasswordInput } from "@/components/forms/password-input";
import { SelectInput } from "@/components/forms/select-input";
import { Heading } from "@/components/screens/settings/heading";
import { Button } from "@/components/ui/button";

import { AppearanceTabs } from "@/components/screens/settings/appearance/appearance-tabs";
import { HideAmountsInput } from "@/components/screens/settings/appearance/hide-amounts-input";
import { DeleteUser } from "@/components/screens/settings/profile/delete-user";
import { SettingsLayout } from "@/components/screens/settings/settings-layout";

const Profile = ({
    mustVerifyEmail,
    status,
    currencies,
}: {
    mustVerifyEmail: boolean;
    status?: string;
    currencies: TCurrencyOption[];
}) => {
    const { auth } = usePage().props.shared;

    const { data, setData, patch, processing, errors, reset } = useForm({
        name: auth.user.name,
        email: auth.user.email,
        currency: auth.user.currency,
        current_password: "",
    });

    const isChangingEmail = data.email.toLowerCase() !== auth.user.email.toLowerCase();

    const submit = (): void => {
        patch(route("settings.profile.update"), {
            preserveScroll: true,
            onFinish: () => reset("current_password"),
        });
    };

    return (
        <AppLayout
            title="Profile settings"
            breadcrumbs={[
                {
                    title: "Profile settings",
                    href: route("settings.profile.edit"),
                },
            ]}
        >
            <SettingsLayout>
                <h1 className="sr-only">Profile settings</h1>

                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="Profile"
                        description="Update your name, email address and default currency"
                    />

                    <Form onSubmit={submit} className="space-y-6">
                        <TextInput
                            label="Name"
                            value={data.name}
                            onChange={(value) => setData("name", value)}
                            error={errors.name}
                            name="name"
                            required
                            autoComplete="name"
                            placeholder="e.g. Rahim Ahmed"
                        />

                        <TextInput
                            label="Email address"
                            type="email"
                            value={data.email}
                            onChange={(value) => setData("email", value)}
                            error={errors.email}
                            name="email"
                            required
                            autoComplete="username"
                            placeholder="e.g. you@example.com"
                        />

                        {isChangingEmail && (
                            <PasswordInput
                                label="Current password"
                                name="current_password"
                                value={data.current_password}
                                onChange={(value) => setData("current_password", value)}
                                error={errors.current_password}
                                required
                                autoComplete="current-password"
                                placeholder="Confirm your password to change your email"
                            />
                        )}

                        <SelectInput<TCurrency>
                            label="Default currency"
                            name="currency"
                            options={currencies}
                            value={data.currency}
                            onChange={(value) => setData("currency", value)}
                            error={errors.currency}
                        />

                        {mustVerifyEmail && auth.user.email_verified_at === null && (
                            <div>
                                <p className="-mt-4 text-sm text-muted-foreground">
                                    Your email address is unverified.{" "}
                                    <Link
                                        href={route("verification.send")}
                                        method="post"
                                        as="button"
                                        className="text-primary underline decoration-primary/40 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current!"
                                    >
                                        Click here to re-send the verification email.
                                    </Link>
                                </p>

                                {status === "verification-link-sent" && (
                                    <div className="mt-2 text-sm font-medium text-success">
                                        A new verification link has been sent to your email address.
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex items-center gap-4">
                            <Button
                                className="cursor-pointer"
                                type="submit"
                                disabled={processing}
                                data-test="update-profile-button"
                            >
                                Save
                            </Button>
                        </div>
                    </Form>
                </div>

                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="Appearance"
                        description="Choose a theme and whether amounts are shown"
                    />
                    <AppearanceTabs />
                    <HideAmountsInput />
                </div>

                <DeleteUser />
            </SettingsLayout>
        </AppLayout>
    );
};

export default Profile;
