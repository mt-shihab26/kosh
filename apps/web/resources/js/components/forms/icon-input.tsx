import type { TColor, TIcon } from "@/types/enums";
import type { ReactNode } from "react";

import { useId, useState } from "react";
import { RiArrowDownSLine, RiProhibited2Line, RiSearchLine } from "@remixicon/react";
import { cn } from "@/lib/utils";
import { ICONS } from "@/lib/icons";

import { borderedInputClassName, FormField } from "./form-field";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export const IconInput = ({
    id,
    label,
    error,
    className,
    color,
    fallback,
    value,
    onChange,
}: {
    id?: string;
    label?: string;
    error?: string;
    className?: string;
    color: TColor | null;
    fallback: TIcon;
    value: TIcon | null;
    onChange: (value: TIcon | null) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const query = search.trim().toLowerCase();
    const icons = (Object.keys(ICONS) as TIcon[]).filter(
        (icon) => !query || icon.includes(query) || ICONS[icon].label.toLowerCase().includes(query),
    );

    const choose = (icon: TIcon | null): void => {
        onChange(icon);
        setOpen(false);
    };

    const changeOpen = (isOpen: boolean): void => {
        setOpen(isOpen);

        if (isOpen) {
            setSearch("");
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
                        color={color}
                        icon={value}
                        fallback={fallback}
                        className="size-6"
                    />
                    <span className={cn("truncate", !value && "text-muted-foreground")}>
                        {value ? ICONS[value].label : "None"}
                    </span>
                    <RiArrowDownSLine className="ml-auto size-4 shrink-0 text-muted-foreground" />
                </DialogTrigger>
                <DialogContent className="flex max-h-[80vh] flex-col gap-4">
                    <DialogTitle>{label ?? "Icon"}</DialogTitle>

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
                                isSelected={value === null}
                                onClick={() => choose(null)}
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
                                    isSelected={icon === value}
                                    onClick={() => choose(icon)}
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
            <span className="w-full truncate text-center">{label}</span>
        </button>
    );
};
