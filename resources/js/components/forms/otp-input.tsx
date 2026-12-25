import { useEffect, useRef } from "react";

import { InputError } from "./input-error";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

import { OTP_MAX_LENGTH } from "@/hooks/use-two-factor-auth";
import { REGEXP_ONLY_DIGITS } from "input-otp";

export const OtpInput = ({
    id,
    name,
    error,
    value,
    onChange,
    disabled,
    autoFocus,
}: {
    id?: string;
    name?: string;
    error?: string;
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    autoFocus?: boolean;
}) => {
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (autoFocus && !disabled) {
            inputRef.current?.focus();
        }
    }, [autoFocus, disabled]);

    return (
        <div className="flex w-full flex-col items-center space-y-3">
            <InputOTP
                ref={inputRef}
                id={id}
                name={name}
                maxLength={OTP_MAX_LENGTH}
                value={value}
                onChange={onChange}
                disabled={disabled}
                pattern={REGEXP_ONLY_DIGITS}
                autoFocus={autoFocus}
            >
                <InputOTPGroup>
                    {Array.from({ length: OTP_MAX_LENGTH }, (_, index) => (
                        <InputOTPSlot key={index} index={index} />
                    ))}
                </InputOTPGroup>
            </InputOTP>
            <InputError message={error} />
        </div>
    );
};
