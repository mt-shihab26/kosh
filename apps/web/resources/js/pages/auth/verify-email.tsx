import { useForm } from "@inertiajs/react";

import { AuthLayout } from "@/components/layouts/auth-layout";
import { Form } from "@/components/forms/form";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { TextLink } from "@/components/screens/auth/text-link";

const VerifyEmail = ({ status }: { status?: string }) => {
    const { post, processing } = useForm({});

    const submit = (): void => {
        post(route("verification.send"));
    };

    return (
        <AuthLayout
            title="Email verification"
            description="Please verify your email address by clicking on the link we just emailed to you."
        >
            {status === "verification-link-sent" && (
                <div className="mb-4 text-center text-sm font-medium text-success">
                    A new verification link has been sent to the email address you provided during
                    registration.
                </div>
            )}

            <Form onSubmit={submit} className="space-y-6 text-center">
                <Button
                    className="cursor-pointer"
                    type="submit"
                    disabled={processing}
                    variant="secondary"
                >
                    {processing && <Spinner />}
                    Resend verification email
                </Button>

                <TextLink href={route("logout")} method="post" className="mx-auto block text-sm">
                    Log out
                </TextLink>
            </Form>
        </AuthLayout>
    );
};

export default VerifyEmail;
