import { useForm } from "@inertiajs/react";

import { AuthLayout } from "@/components/layouts/auth-layout";
import { Form } from "@/components/forms/form";
import { TextInput } from "@/components/forms/text-input";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const ResetPassword = ({
    token,
    email,
    passwordRules,
}: {
    token: string;
    email: string;
    passwordRules: string;
}) => {
    const { data, setData, post, processing, errors, reset } = useForm({
        token,
        email,
        password: "",
        password_confirmation: "",
    });

    const submit = (): void => {
        post(route("password.update"), {
            onSuccess: () => reset("password", "password_confirmation"),
        });
    };

    return (
        <AuthLayout title="Reset password" description="Please enter your new password below">
            <Form onSubmit={submit}>
                <div className="grid gap-6">
                    <TextInput
                        label="Email"
                        type="email"
                        name="email"
                        autoComplete="email"
                        value={data.email}
                        error={errors.email}
                        readOnly
                    />

                    <PasswordInput
                        label="Password"
                        name="password"
                        value={data.password}
                        onChange={(value) => setData("password", value)}
                        error={errors.password}
                        autoComplete="new-password"
                        autoFocus
                        placeholder="Password"
                        passwordrules={passwordRules}
                    />

                    <PasswordInput
                        label="Confirm password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        onChange={(value) => setData("password_confirmation", value)}
                        error={errors.password_confirmation}
                        autoComplete="new-password"
                        placeholder="Confirm password"
                        passwordrules={passwordRules}
                    />

                    <Button
                        type="submit"
                        className="mt-4 w-full cursor-pointer"
                        disabled={processing}
                        data-test="reset-password-button"
                    >
                        {processing && <Spinner />}
                        Reset password
                    </Button>
                </div>
            </Form>
        </AuthLayout>
    );
};

export default ResetPassword;
