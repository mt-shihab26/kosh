import type { ComponentProps } from "react";

import { useRef } from "react";
import { useForm } from "@inertiajs/react";

import { AppLayout } from "@/layouts/app-layout";
import { Form } from "@/components/forms/form";
import { Heading } from "@/components/screens/settings/heading";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";

import { SettingsLayout } from "@/components/screens/settings/settings-layout";
import { ManagePasskeys } from "@/components/screens/settings/security/manage-passkeys";
import { ManageTwoFactor } from "@/components/screens/settings/security/manage-two-factor";

const Security = (
    props: {
        passwordRules: string;
    } & ComponentProps<typeof ManagePasskeys> &
        ComponentProps<typeof ManageTwoFactor>,
) => {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const { data, setData, put, processing, errors, reset } = useForm({
        current_password: "",
        password: "",
        password_confirmation: "",
    });

    const submit = (): void => {
        put(route("settings.security.password.update"), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errors) => {
                reset("password", "password_confirmation", "current_password");

                if (errors.password) {
                    passwordInput.current?.focus();
                }

                if (errors.current_password) {
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <AppLayout
            title="Security settings"
            size="narrow"
            breadcrumbs={[
                {
                    title: "Security settings",
                    href: route("settings.security.edit"),
                },
            ]}
        >
            <SettingsLayout>
                <h1 className="sr-only">Security settings</h1>

                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title="Update password"
                        description="Ensure your account is using a long, random password to stay secure"
                    />

                    <Form onSubmit={submit} className="space-y-6">
                        <PasswordInput
                            label="Current password"
                            ref={currentPasswordInput}
                            name="current_password"
                            value={data.current_password}
                            onChange={(value) => setData("current_password", value)}
                            error={errors.current_password}
                            autoComplete="current-password"
                            placeholder="Current password"
                        />

                        <PasswordInput
                            label="New password"
                            ref={passwordInput}
                            name="password"
                            value={data.password}
                            onChange={(value) => setData("password", value)}
                            error={errors.password}
                            autoComplete="new-password"
                            placeholder="New password"
                            passwordrules={props.passwordRules}
                        />

                        <PasswordInput
                            label="Confirm password"
                            name="password_confirmation"
                            value={data.password_confirmation}
                            onChange={(value) => setData("password_confirmation", value)}
                            error={errors.password_confirmation}
                            autoComplete="new-password"
                            placeholder="Confirm password"
                            passwordrules={props.passwordRules}
                        />

                        <div className="flex items-center gap-4">
                            <Button
                                className="cursor-pointer"
                                type="submit"
                                disabled={processing}
                                data-test="update-password-button"
                            >
                                Save
                            </Button>
                        </div>
                    </Form>
                </div>

                <ManageTwoFactor
                    canManageTwoFactor={props.canManageTwoFactor}
                    requiresConfirmation={props.requiresConfirmation}
                    twoFactorEnabled={props.twoFactorEnabled}
                />

                <ManagePasskeys
                    canManagePasskeys={props.canManagePasskeys}
                    passkeys={props.passkeys}
                />
            </SettingsLayout>
        </AppLayout>
    );
};

export default Security;
