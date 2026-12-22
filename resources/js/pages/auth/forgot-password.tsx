import { useForm } from "@inertiajs/react";

import { AuthLayout } from "@/components/layouts/auth-layout";
import { RiLoaderLine } from "@remixicon/react";
import { Form } from "@/components/forms/form";
import { TextInput } from "@/components/forms/text-input";
import { Button } from "@/components/ui/button";

import { TextLink } from "@/components/screens/auth/text-link";

const ForgotPassword = ({ status }: { status?: string }) => {
    const { data, setData, post, processing, errors } = useForm({
        email: "",
    });

    const submit = (): void => {
        post(route("password.email"));
    };

    return (
        <AuthLayout
            title="Forgot password"
            description="Enter your email to receive a password reset link"
        >
            {status && (
                <div className="mb-4 text-center text-sm font-medium text-success">{status}</div>
            )}

            <div className="space-y-6">
                <Form onSubmit={submit}>
                    <TextInput
                        label="Email address"
                        type="email"
                        name="email"
                        value={data.email}
                        onChange={(value) => setData("email", value)}
                        error={errors.email}
                        autoComplete="off"
                        autoFocus
                        placeholder="e.g. you@example.com"
                    />

                    <div className="my-6 flex items-center justify-start">
                        <Button
                            type="submit"
                            className="w-full cursor-pointer"
                            disabled={processing}
                            data-test="email-password-reset-link-button"
                        >
                            {processing && <RiLoaderLine className="size-4.5 animate-spin" />}
                            Email password reset link
                        </Button>
                    </div>
                </Form>

                <div className="space-x-1 text-center text-sm text-muted-foreground">
                    <span>Or, return to</span>
                    <TextLink href={route("login")}>log in</TextLink>
                </div>
            </div>
        </AuthLayout>
    );
};

export default ForgotPassword;
