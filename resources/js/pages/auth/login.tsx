import { useForm } from "@inertiajs/react";
import { isStandalone } from "@/hooks/use-install-prompt";

import { AuthLayout } from "@/components/layouts/auth-layout";
import { Form } from "@/components/forms/form";
import { CheckboxInput } from "@/components/forms/checkbox-input";
import { TextInput } from "@/components/forms/text-input";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { PasskeyVerify } from "@/components/screens/auth/passkey-verify";
import { TextLink } from "@/components/screens/auth/text-link";

const Login = ({ status, canResetPassword }: { status?: string; canResetPassword: boolean }) => {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: "",
        password: "",
        remember: isStandalone(),
    });

    const submit = (): void => {
        post(route("login.store"), {
            onSuccess: () => reset("password"),
        });
    };

    return (
        <AuthLayout
            title="Log in to your account"
            description="Enter your email and password below to log in"
        >
            <PasskeyVerify remember={data.remember} />

            <Form onSubmit={submit} className="flex flex-col gap-6">
                <div className="grid gap-6">
                    <TextInput
                        label="Email address"
                        type="email"
                        name="email"
                        value={data.email}
                        onChange={(value) => setData("email", value)}
                        error={errors.email}
                        required
                        autoFocus
                        tabIndex={1}
                        autoComplete="email"
                        placeholder="e.g. you@example.com"
                    />

                    <PasswordInput
                        label="Password"
                        action={
                            canResetPassword && (
                                <TextLink
                                    href={route("password.request")}
                                    className="text-sm"
                                    tabIndex={5}
                                >
                                    Forgot your password?
                                </TextLink>
                            )
                        }
                        name="password"
                        value={data.password}
                        onChange={(value) => setData("password", value)}
                        error={errors.password}
                        required
                        tabIndex={2}
                        autoComplete="current-password"
                        placeholder="Password"
                    />

                    <CheckboxInput
                        label="Remember me"
                        name="remember"
                        checked={data.remember}
                        onChange={(checked) => setData("remember", checked)}
                        error={errors.remember}
                        tabIndex={3}
                    />

                    <Button
                        type="submit"
                        className="mt-4 w-full cursor-pointer"
                        tabIndex={4}
                        disabled={processing}
                        data-test="login-button"
                    >
                        {processing && <Spinner />}
                        Log in
                    </Button>
                </div>

                <div className="text-center text-sm text-muted-foreground">
                    Don't have an account?{" "}
                    <TextLink href={route("register")} tabIndex={5}>
                        Sign up
                    </TextLink>
                </div>
            </Form>

            {status && (
                <div className="mb-4 text-center text-sm font-medium text-success">{status}</div>
            )}
        </AuthLayout>
    );
};

export default Login;
