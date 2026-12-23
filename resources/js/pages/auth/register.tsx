import { useForm } from "@inertiajs/react";

import { AuthLayout } from "@/components/layouts/auth-layout";
import { Form } from "@/components/forms/form";
import { TextInput } from "@/components/forms/text-input";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { TextLink } from "@/components/screens/auth/text-link";

const Register = ({ passwordRules }: { passwordRules: string }) => {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
    });

    const submit = (): void => {
        post(route("register.store"), {
            onSuccess: () => reset("password", "password_confirmation"),
        });
    };

    return (
        <AuthLayout
            title="Create an account"
            description="Enter your details below to create your account"
        >
            <Form onSubmit={submit} className="flex flex-col gap-6">
                <fieldset disabled={processing} className="grid gap-6">
                    <TextInput
                        label="Name"
                        required
                        autoFocus
                        tabIndex={1}
                        autoComplete="name"
                        name="name"
                        value={data.name}
                        onChange={(value) => setData("name", value)}
                        error={errors.name}
                        placeholder="e.g. Rahim Ahmed"
                    />

                    <TextInput
                        label="Email address"
                        type="email"
                        required
                        tabIndex={2}
                        autoComplete="email"
                        name="email"
                        value={data.email}
                        onChange={(value) => setData("email", value)}
                        error={errors.email}
                        placeholder="e.g. you@example.com"
                    />

                    <PasswordInput
                        label="Password"
                        required
                        tabIndex={3}
                        autoComplete="new-password"
                        name="password"
                        value={data.password}
                        onChange={(value) => setData("password", value)}
                        error={errors.password}
                        placeholder="Password"
                        passwordrules={passwordRules}
                    />

                    <PasswordInput
                        label="Confirm password"
                        required
                        tabIndex={4}
                        autoComplete="new-password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        onChange={(value) => setData("password_confirmation", value)}
                        error={errors.password_confirmation}
                        placeholder="Confirm password"
                        passwordrules={passwordRules}
                    />

                    <Button
                        type="submit"
                        className="mt-2 w-full cursor-pointer"
                        tabIndex={5}
                        data-test="register-user-button"
                    >
                        {processing && <Spinner />}
                        Create account
                    </Button>

                    <p className="text-center text-sm text-muted-foreground">
                        By creating an account you confirm that you are at least 18 and agree to the{" "}
                        <a
                            href={route("terms")}
                            target="_blank"
                            rel="noreferrer"
                            className="text-primary underline underline-offset-4"
                        >
                            Terms
                        </a>{" "}
                        and{" "}
                        <a
                            href={route("privacy")}
                            target="_blank"
                            rel="noreferrer"
                            className="text-primary underline underline-offset-4"
                        >
                            Privacy Policy
                        </a>
                        .
                    </p>
                </fieldset>

                <div className="text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <TextLink href={route("login")} tabIndex={6}>
                        Log in
                    </TextLink>
                </div>
            </Form>
        </AuthLayout>
    );
};

export default Register;
