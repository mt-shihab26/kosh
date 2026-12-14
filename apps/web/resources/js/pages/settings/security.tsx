import type { ComponentProps } from "react";

import { useRef } from "react";
import { useForm } from "@inertiajs/react";

import { AppLayout } from "@/layouts/app-layout";
import { Form } from "@/components/elements/form";
import { Heading } from "@/components/screens/settings/heading";
import { InputError } from "@/components/elements/input-error";
import { PasswordInput } from "@/components/elements/password-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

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
                        <div className="grid gap-2">
                            <Label htmlFor="current_password">Current password</Label>

                            <PasswordInput
                                id="current_password"
                                ref={currentPasswordInput}
                                name="current_password"
                                value={data.current_password}
                                onChange={(e) => setData("current_password", e.target.value)}
                                className="mt-1 block w-full"
                                autoComplete="current-password"
                                placeholder="Current password"
                            />

                            <InputError message={errors.current_password} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password">New password</Label>

                            <PasswordInput
                                id="password"
                                ref={passwordInput}
                                name="password"
                                value={data.password}
                                onChange={(e) => setData("password", e.target.value)}
                                className="mt-1 block w-full"
                                autoComplete="new-password"
                                placeholder="New password"
                                passwordrules={props.passwordRules}
                            />

                            <InputError message={errors.password} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password_confirmation">Confirm password</Label>

                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                value={data.password_confirmation}
                                onChange={(e) => setData("password_confirmation", e.target.value)}
                                className="mt-1 block w-full"
                                autoComplete="new-password"
                                placeholder="Confirm password"
                                passwordrules={props.passwordRules}
                            />

                            <InputError message={errors.password_confirmation} />
                        </div>

                        <div className="flex items-center gap-4">
                            <Button type="submit" disabled={processing} data-test="update-password-button">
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
