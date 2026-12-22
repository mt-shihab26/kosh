import { useForm } from "@inertiajs/react";
import { useTwoFactorAuth } from "@/hooks/use-two-factor-auth";
import { useEffect, useRef, useState } from "react";

import { RiShieldCheckLine } from "@remixicon/react";
import { Form } from "@/components/forms/form";
import { Heading } from "@/components/screens/settings/shared/heading";
import { Button } from "@/components/ui/button";

import { TwoFactorRecoveryCodes } from "./two-factor-recovery-codes";
import { TwoFactorSetupModal } from "./two-factor-setup-modal";

export const ManageTwoFactor = (props: {
    canManageTwoFactor?: boolean;
    requiresConfirmation?: boolean;
    twoFactorEnabled?: boolean;
}) => {
    const requiresConfirmation = props.requiresConfirmation ?? false;
    const twoFactorEnabled = props.twoFactorEnabled ?? false;

    const {
        qrCodeSvg,
        hasSetupData,
        manualSetupKey,
        clearSetupData,
        clearTwoFactorAuthData,
        fetchSetupData,
        recoveryCodesList,
        fetchRecoveryCodes,
        errors,
    } = useTwoFactorAuth();
    const [showSetupModal, setShowSetupModal] = useState<boolean>(false);
    const prevTwoFactorEnabled = useRef(twoFactorEnabled);
    const disableForm = useForm({});
    const enableForm = useForm({});

    const disableTwoFactor = (): void => {
        disableForm.delete(route("two-factor.disable"));
    };

    const enableTwoFactor = (): void => {
        enableForm.post(route("two-factor.enable"), {
            onSuccess: () => setShowSetupModal(true),
        });
    };

    useEffect(() => {
        if (prevTwoFactorEnabled.current && !twoFactorEnabled) {
            clearTwoFactorAuthData();
        }

        prevTwoFactorEnabled.current = twoFactorEnabled;
    }, [twoFactorEnabled, clearTwoFactorAuthData]);

    if (!(props.canManageTwoFactor ?? false)) {
        return null;
    }

    return (
        <div className="space-y-6">
            <Heading
                variant="small"
                title="Two-factor authentication"
                description="Manage your two-factor authentication settings"
            />
            {twoFactorEnabled ? (
                <div className="flex flex-col items-start justify-start space-y-4">
                    <span className="border border-success/20 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                        Enabled
                    </span>
                    <p className="text-sm text-muted-foreground">
                        You will be prompted for a secure, random pin during login, which you can
                        retrieve from the TOTP-supported application on your phone.
                    </p>

                    <div className="relative inline">
                        <Form onSubmit={disableTwoFactor}>
                            <Button
                                className="cursor-pointer"
                                variant="destructive"
                                type="submit"
                                disabled={disableForm.processing}
                            >
                                Disable 2FA
                            </Button>
                        </Form>
                    </div>

                    <TwoFactorRecoveryCodes
                        recoveryCodesList={recoveryCodesList}
                        fetchRecoveryCodes={fetchRecoveryCodes}
                        errors={errors}
                    />
                </div>
            ) : (
                <div className="flex flex-col items-start justify-start space-y-4">
                    <p className="text-sm text-muted-foreground">
                        When you enable two-factor authentication, you will be prompted for a secure
                        pin during login. This pin can be retrieved from a TOTP-supported
                        application on your phone.
                    </p>

                    <div>
                        {hasSetupData ? (
                            <Button
                                className="cursor-pointer"
                                onClick={() => setShowSetupModal(true)}
                            >
                                <RiShieldCheckLine className="size-4" />
                                Continue setup
                            </Button>
                        ) : (
                            <Form onSubmit={enableTwoFactor}>
                                <Button
                                    className="cursor-pointer"
                                    type="submit"
                                    disabled={enableForm.processing}
                                >
                                    Enable 2FA
                                </Button>
                            </Form>
                        )}
                    </div>
                </div>
            )}

            <TwoFactorSetupModal
                isOpen={showSetupModal}
                onClose={() => setShowSetupModal(false)}
                requiresConfirmation={requiresConfirmation}
                twoFactorEnabled={twoFactorEnabled}
                qrCodeSvg={qrCodeSvg}
                manualSetupKey={manualSetupKey}
                clearSetupData={clearSetupData}
                fetchSetupData={fetchSetupData}
                errors={errors}
            />
        </div>
    );
};
