// Components
import { Head, useForm } from "@inertiajs/react";
import { AuthLayout } from "@/layouts/auth-layout";
import { Form } from "@/components/elements/form";
import { TextLink } from "@/components/elements/text-link";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const VerifyEmail = ({ status }: { status?: string }) => {
    const { post, processing } = useForm({});

    const submit = (): void => {
        post(route("verification.send"));
    };

    return (
        <>
            <Head title="Email verification" />

            {status === "verification-link-sent" && (
                <div className="mb-4 text-center text-sm font-medium text-green-600">
                    A new verification link has been sent to the email address you provided during
                    registration.
                </div>
            )}

            <Form onSubmit={submit} className="space-y-6 text-center">
                <Button disabled={processing} variant="secondary">
                    {processing && <Spinner />}
                    Resend verification email
                </Button>

                <TextLink href={route("logout")} method="post" className="mx-auto block text-sm">
                    Log out
                </TextLink>
            </Form>
        </>
    );
};

VerifyEmail.layout = [
    AuthLayout,
    {
        title: "Email verification",
        description: "Please verify your email address by clicking on the link we just emailed to you.",
    },
];

export default VerifyEmail;
