import { Head, useForm } from "@inertiajs/react";
import { AuthLayout } from "@/layouts/auth-layout";
import { Form } from "@/components/elements/form";
import { InputError } from "@/components/elements/input-error";
import { PasswordInput } from "@/components/elements/password-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { PasskeyVerify } from "@/components/elements/passkey-verify";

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
        <>
            <Head title="Confirm password" />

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
                    <div className="grid gap-2">
                        <Label htmlFor="password">Password</Label>
                        <PasswordInput
                            id="password"
                            name="password"
                            value={data.password}
                            onChange={(e) => setData("password", e.target.value)}
                            placeholder="Password"
                            autoComplete="current-password"
                            autoFocus
                        />

                        <InputError message={errors.password} />
                    </div>

                    <div className="flex items-center">
                        <Button
                            className="w-full"
                            disabled={processing}
                            data-test="confirm-password-button"
                        >
                            {processing && <Spinner />}
                            Confirm password
                        </Button>
                    </div>
                </div>
            </Form>
        </>
    );
};

ConfirmPassword.layout = [
    AuthLayout,
    {
        title: "Confirm password",
        description:
            "This is a secure area of the application. Please confirm your password before continuing.",
    },
];

export default ConfirmPassword;
