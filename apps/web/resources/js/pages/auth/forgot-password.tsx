import { useForm } from "@inertiajs/react";

import { AuthLayout } from "@/layouts/auth-layout";
import { RiLoaderLine } from "@remixicon/react";
import { Form } from "@/components/elements/form";
import { InputError } from "@/components/elements/input-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
                <div className="mb-4 text-center text-sm font-medium text-green-600">{status}</div>
            )}

            <div className="space-y-6">
                <Form onSubmit={submit}>
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email address</Label>
                        <Input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            autoComplete="off"
                            autoFocus
                            placeholder="email@example.com"
                        />

                        <InputError message={errors.email} />
                    </div>

                    <div className="my-6 flex items-center justify-start">
                        <Button
                            type="submit"
                            className="w-full"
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
