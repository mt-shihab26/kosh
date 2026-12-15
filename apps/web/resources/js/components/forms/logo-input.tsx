import type { TColor, TIcon } from "@/types/enums";

import { useEffect, useState } from "react";
import { RiDeleteBinLine } from "@remixicon/react";

import { FileUpload } from "./file-upload";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { Button } from "@/components/ui/button";

/**
 * A logo upload with a preview of the avatar it makes. The chosen file replaces the stored
 * logo, and removing clears both.
 */
export const LogoInput = ({
    label,
    error,
    color,
    icon,
    fallback,
    logo,
    file,
    isRemoved,
    onChange,
    onRemove,
}: {
    label?: string;
    error?: string;
    color: TColor | null;
    icon: TIcon | null;
    fallback: TIcon;
    logo: string | null;
    file: File | null;
    isRemoved: boolean;
    onChange: (file: File) => void;
    onRemove: () => void;
}) => {
    const [preview, setPreview] = useState<string | null>(null);

    useEffect(() => {
        if (!file) {
            setPreview(null);

            return;
        }

        const url = URL.createObjectURL(file);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [file]);

    const shown = preview ?? (isRemoved ? null : logo);

    return (
        <div className="flex items-start gap-4">
            <EntityAvatar
                color={color}
                icon={icon}
                logo={shown}
                fallback={fallback}
                className="mt-7 size-16"
            />
            <FileUpload
                label={label}
                error={error}
                className="flex-1"
                accept="image/png,image/jpeg,image/webp"
                hint="PNG, JPG or WebP, up to 1 MB"
                onChange={([chosen]) => onChange(chosen)}
            />
            {shown && (
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="mt-7 cursor-pointer"
                    aria-label="Remove logo"
                    onClick={onRemove}
                >
                    <RiDeleteBinLine className="size-4" />
                </Button>
            )}
        </div>
    );
};
