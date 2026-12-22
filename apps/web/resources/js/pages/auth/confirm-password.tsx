import { useForm } from "@inertiajs/react";

import { AuthLayout } from "@/components/layouts/auth-layout";
import { Form } from "@/components/forms/form";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { PasskeyVerify } from "@/components/screens/auth/passkey-verify";

const ConfirmPassword = () => {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: "",
    });

    const submit = (): void => {
        post(route("password.confirm.store"), {
            onSuccess: () => reset("password"),
        });
    };

    return (
        <AuthLayout
            title="Confirm password"
            description="This is a secure area of the application. Please confirm your password before continuing."
        >
            <PasskeyVerify
                routes={{
                    options: { url: route("passkey.confirm-options"), method: "get" },
                    submit: { url: route("passkey.confirm"), method: "post" },
                }}
                label="Confirm with passkey"
                loadingLabel="Confirming..."
                separator="Or confirm with password"
            />

            <Form onSubmit={submit}>
                <div className="space-y-6">
                    <PasswordInput
                        label="Password"
                        name="password"
                        value={data.password}
                        onChange={(value) => setData("password", value)}
                        error={errors.password}
                        placeholder="Password"
                        autoComplete="current-password"
                        autoFocus
                    />

                    <div className="flex items-center">
                        <Button
                            type="submit"
                            className="w-full cursor-pointer"
                            disabled={processing}
                            data-test="confirm-password-button"
                        >
                            {processing && <Spinner />}
                            Confirm password
                        </Button>
                    </div>
                </div>
            </Form>
        </AuthLayout>
    );
};

export default ConfirmPassword;
