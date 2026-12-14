import type { ComponentProps, Ref } from "react";

import { usePasswordVisibility } from "@/hooks/use-password-visibility";
import { cn } from "@/lib/utils";

import { Input } from "@/components/ui/input";
import { RiEyeLine, RiEyeOffLine } from "@remixicon/react";

export const PasswordInput = ({
    className,
    ref,
    ...props
}: Omit<ComponentProps<"input">, "type"> & { ref?: Ref<HTMLInputElement> }) => {
    const [showPassword, toggleShowPassword] = usePasswordVisibility();

    return (
        <div className="relative">
            <Input
                type={showPassword ? "text" : "password"}
                className={cn("pr-10", className)}
                ref={ref}
                {...props}
            />
            <button
                type="button"
                onClick={toggleShowPassword}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none"
                aria-label={showPassword ? "Hide password" : "Show password"}
                tabIndex={-1}
            >
                {showPassword ? <RiEyeOffLine className="size-4.5" /> : <RiEyeLine className="size-4.5" />}
            </button>
        </div>
    );
};
