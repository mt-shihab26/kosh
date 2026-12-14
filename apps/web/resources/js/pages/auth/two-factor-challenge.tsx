import { useForm } from "@inertiajs/react";
import { useMemo, useState } from "react";

import { AuthLayout } from "@/layouts/auth-layout";
import { Form } from "@/components/forms/form";
import { OtpInput } from "@/components/forms/otp-input";
import { TextInput } from "@/components/forms/text-input";
import { Button } from "@/components/ui/button";

const TwoFactorChallenge = () => {
    const [showRecoveryInput, setShowRecoveryInput] = useState<boolean>(false);

    const { data, setData, post, processing, errors, reset, clearErrors, transform } = useForm({
        code: "",
        recovery_code: "",
    });

    const authConfigContent = useMemo<{
        title: string;
        description: string;
        toggleText: string;
    }>(() => {
        if (showRecoveryInput) {
            return {
                title: "Recovery code",
                description:
                    "Please confirm access to your account by entering one of your emergency recovery codes.",
                toggleText: "login using an authentication code",
            };
        }

        return {
            title: "Authentication code",
            description:
                "Enter the authentication code provided by your authenticator application.",
            toggleText: "login using a recovery code",
        };
    }, [showRecoveryInput]);

    const toggleRecoveryMode = (): void => {
        setShowRecoveryInput(!showRecoveryInput);
        clearErrors();
        reset();
    };

    const submit = (): void => {
        transform((formData) =>
            showRecoveryInput ? { recovery_code: formData.recovery_code } : { code: formData.code },
        );

        post(route("two-factor.login.store"), {
            onError: () => reset(),
            onSuccess: () => {
                if (!showRecoveryInput) {
                    reset();
                }
            },
        });
    };

    return (
        <AuthLayout title={authConfigContent.title} description={authConfigContent.description}>
            <div className="space-y-6">
                <Form onSubmit={submit} className="space-y-4">
                    {showRecoveryInput ? (
                        <TextInput
                            label="Recovery code"
                            hideLabel
                            name="recovery_code"
                            value={data.recovery_code}
                            onChange={(value) => setData("recovery_code", value)}
                            error={errors.recovery_code}
                            placeholder="Enter recovery code"
                            autoFocus={showRecoveryInput}
                            required
                        />
                    ) : (
                        <OtpInput
                            name="code"
                            value={data.code}
                            onChange={(value) => setData("code", value)}
                            error={errors.code}
                            disabled={processing}
                            autoFocus
                        />
                    )}

                    <Button type="submit" className="cursor-pointer w-full" disabled={processing}>
                        Continue
                    </Button>

                    <div className="text-center text-sm text-muted-foreground">
                        <span>or you can </span>
                        <button
                            type="button"
                            className="cursor-pointer text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                            onClick={toggleRecoveryMode}
                        >
                            {authConfigContent.toggleText}
                        </button>
                    </div>
                </Form>
            </div>
        </AuthLayout>
    );
};

export default TwoFactorChallenge;
