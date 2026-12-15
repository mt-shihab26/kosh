import type { TColor, TIcon } from "@/types/enums";
import type { ReactNode } from "react";

import { useEffect, useId, useState } from "react";
import {
    RiArrowDownSLine,
    RiDeleteBinLine,
    RiProhibited2Line,
    RiSearchLine,
} from "@remixicon/react";
import { cn } from "@/lib/utils";
import { COLORS } from "@/lib/colors";
import { ICONS } from "@/lib/icons";

import { ColorInput } from "./color-input";
import { FileUpload } from "./file-upload";
import { borderedInputClassName, FormField } from "./form-field";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type TAvatarValue = {
    color: TColor | null;
    icon: TIcon | null;
    logo: File | null;
    remove_logo: boolean;
};

/**
 * One dialog to pick an account's or category's color, and either an icon or a logo upload,
 * never both: choosing an icon removes the logo, and choosing a logo clears the icon.
 */
export const AppearanceInput = ({
    id,
    label,
    error,
    className,
    fallback,
    storedLogo,
    value,
    onChange,
}: {
    id?: string;
    label?: string;
    error?: string;
    className?: string;
    fallback: TIcon;
    storedLogo: string | null;
    value: TAvatarValue;
    onChange: (value: TAvatarValue) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [open, setOpen] = useState(false);
    const [tab, setTab] = useState<"icon" | "logo">("icon");
    const [search, setSearch] = useState("");
    const [preview, setPreview] = useState<string | null>(null);

    useEffect(() => {
        if (!value.logo) {
            setPreview(null);

            return;
        }

        const url = URL.createObjectURL(value.logo);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [value.logo]);

    const logo = preview ?? (value.remove_logo ? null : storedLogo);

    const query = search.trim().toLowerCase();
    const icons = (Object.keys(ICONS) as TIcon[]).filter(
        (icon) => !query || icon.includes(query) || ICONS[icon].label.toLowerCase().includes(query),
    );

    const chooseIcon = (icon: TIcon | null): void => {
        onChange({ ...value, icon, logo: null, remove_logo: storedLogo !== null });
        setOpen(false);
    };

    const chooseLogo = (file: File): void => {
        onChange({ ...value, icon: null, logo: file, remove_logo: false });
        setOpen(false);
    };

    const removeLogo = (): void => {
        onChange({ ...value, icon: null, logo: null, remove_logo: storedLogo !== null });
    };

    const changeOpen = (isOpen: boolean): void => {
        setOpen(isOpen);

        if (isOpen) {
            setSearch("");
            setTab(logo ? "logo" : "icon");
        }
    };

    return (
        <FormField id={inputId} label={label} error={error} className={className}>
            <Dialog open={open} onOpenChange={changeOpen}>
                <DialogTrigger
                    id={inputId}
                    aria-labelledby={label ? `${inputId}-label` : undefined}
                    aria-invalid={error ? true : undefined}
                    className={cn(
                        "cursor-pointer",
                        "flex h-10 w-full items-center gap-2 border bg-transparent text-left text-sm",
                        borderedInputClassName,
                    )}
                >
                    <EntityAvatar
                        color={value.color}
                        icon={value.icon}
                        logo={logo}
                        fallback={fallback}
                        className="size-6"
                    />
                    <span
                        className={cn(
                            "truncate",
                            !logo && !value.icon && !value.color && "text-muted-foreground",
                        )}
                    >
                        {[
                            value.color ? COLORS[value.color].label : null,
                            logo ? "Logo" : value.icon ? ICONS[value.icon].label : null,
                        ]
                            .filter(Boolean)
                            .join(" · ") || "None"}
                    </span>
                    <RiArrowDownSLine className="ml-auto size-4 shrink-0 text-muted-foreground" />
                </DialogTrigger>
                <DialogContent className="flex max-h-[80vh] flex-col gap-4">
                    <DialogTitle>{label ?? "Appearance"}</DialogTitle>

                    <ColorInput
                        label="Color"
                        value={value.color}
                        onChange={(color) => onChange({ ...value, color })}
                    />

                    <Tabs
                        value={tab}
                        onValueChange={(selected) => setTab(selected as "icon" | "logo")}
                        className="flex min-h-0 flex-col gap-4"
                    >
                        <TabsList>
                            <TabsTrigger className="cursor-pointer" value="icon">
                                Icon
                            </TabsTrigger>
                            <TabsTrigger className="cursor-pointer" value="logo">
                                Logo
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="icon" className="flex min-h-0 flex-col gap-4">
                            <div className="relative">
                                <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    type="search"
                                    aria-label="Search icons"
                                    placeholder="Search icons"
                                    className={`${borderedInputClassName} pl-9`}
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <div className="grid min-h-0 grid-cols-4 gap-1 overflow-y-auto sm:grid-cols-6">
                                {!query && (
                                    <IconOption
                                        label="None"
                                        isSelected={!logo && value.icon === null}
                                        onClick={() => chooseIcon(null)}
                                    >
                                        <RiProhibited2Line className="size-5 text-muted-foreground" />
                                    </IconOption>
                                )}
                                {icons.map((icon) => {
                                    const Icon = ICONS[icon].icon;

                                    return (
                                        <IconOption
                                            key={icon}
                                            label={ICONS[icon].label}
                                            isSelected={!logo && icon === value.icon}
                                            onClick={() => chooseIcon(icon)}
                                        >
                                            <Icon className="size-5" />
                                        </IconOption>
                                    );
                                })}
                            </div>

                            {icons.length === 0 && (
                                <p className="px-2 py-6 text-center text-muted-foreground">
                                    No icons match "{search.trim()}"
                                </p>
                            )}
                        </TabsContent>

                        <TabsContent value="logo" className="flex flex-col gap-4">
                            <div className="flex items-center gap-4">
                                <EntityAvatar
                                    color={value.color}
                                    icon={null}
                                    logo={logo}
                                    fallback={fallback}
                                    className="size-16"
                                />
                                <FileUpload
                                    className="flex-1"
                                    accept="image/png,image/jpeg,image/webp"
                                    hint="PNG, JPG or WebP, up to 1 MB"
                                    onChange={([file]) => chooseLogo(file)}
                                />
                            </div>
                            {logo && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="cursor-pointer self-start"
                                    onClick={removeLogo}
                                >
                                    <RiDeleteBinLine className="size-4" />
                                    Remove logo
                                </Button>
                            )}
                        </TabsContent>
                    </Tabs>
                </DialogContent>
            </Dialog>
        </FormField>
    );
};

const IconOption = ({
    label,
    isSelected,
    onClick,
    children,
}: {
    label: string;
    isSelected: boolean;
    onClick: () => void;
    children: ReactNode;
}) => {
    return (
        <button
            type="button"
            aria-pressed={isSelected}
            onClick={onClick}
            className={cn(
                "cursor-pointer",
                "flex flex-col items-center gap-1 p-2 text-xs transition-colors hover:bg-muted",
                isSelected && "bg-muted font-medium",
            )}
        >
            {children}
            <span className="w-full text-center leading-tight wrap-break-word">{label}</span>
        </button>
    );
};
