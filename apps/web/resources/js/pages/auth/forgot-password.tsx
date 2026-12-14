// Components
import { Head, useForm } from "@inertiajs/react";
import { AuthLayout } from "@/layouts/auth-layout";
import { LoaderCircle } from "lucide-react";
import { Form } from "@/components/elements/form";
import { InputError } from "@/components/elements/input-error";
import { TextLink } from "@/components/elements/text-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ForgotPassword = ({ status }: { status?: string }) => {
    const { data, setData, post, processing, errors } = useForm({
        email: "",
    });

    const submit = (): void => {
        post(route("password.email"));
    };

    return (
        <>
            <Head title="Forgot password" />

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
                            className="w-full"
                            disabled={processing}
                            data-test="email-password-reset-link-button"
                        >
                            {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                            Email password reset link
                        </Button>
                    </div>
                </Form>

                <div className="space-x-1 text-center text-sm text-muted-foreground">
                    <span>Or, return to</span>
                    <TextLink href={route("login")}>log in</TextLink>
                </div>
            </div>
        </>
    );
};

ForgotPassword.layout = [
    AuthLayout,
    {
        title: "Forgot password",
        description: "Enter your email to receive a password reset link",
    },
];

export default ForgotPassword;
