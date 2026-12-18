import type { TTagOption } from "@/types/options";

import { useId, useState } from "react";

import { cn } from "@/lib/utils";

import {
    RiAddLine,
    RiArrowDownSLine,
    RiArrowLeftLine,
    RiCheckLine,
    RiSearchLine,
} from "@remixicon/react";
import { borderedInputClassName, FormField } from "./form-field";
import { ResponsivePopup } from "@/components/elements/responsive-popup";
import { TagBadge } from "@/components/elements/tag-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const MAX_TAGS = 10;

const cleanName = (name: string): string => name.trim().replace(/\s+/g, " ").slice(0, 50);

export const TagsInput = ({
    id,
    label,
    error,
    options,
    value,
    onChange,
}: {
    id?: string;
    label?: string;
    error?: string;
    options: TTagOption[];
    value: string[];
    onChange: (value: string[]) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [isCreating, setIsCreating] = useState(false);
    const [newName, setNewName] = useState("");

    const isChosen = (name: string): boolean =>
        value.some((tag) => tag.toLowerCase() === name.toLowerCase());

    const findOption = (name: string): TTagOption | undefined =>
        options.find((option) => option.label.toLowerCase() === name.toLowerCase());

    const query = cleanName(search).toLowerCase();
    const newTags: TTagOption[] = value
        .filter((tag) => !findOption(tag))
        .map((tag) => ({ value: `new:${tag}`, label: tag, color: null }));
    const matches = [...newTags, ...options].filter((option) =>
        option.label.toLowerCase().includes(query),
    );
    const isFull = value.length >= MAX_TAGS;

    const name = cleanName(newName);
    const existing = name === "" ? undefined : findOption(name);
    const newNameHint =
        name !== "" && isChosen(name)
            ? `"${name}" is already added`
            : existing
              ? `"${existing.label}" already exists, so it will be added`
              : undefined;

    const toggle = (tag: string): void => {
        if (isChosen(tag)) {
            onChange(value.filter((item) => item.toLowerCase() !== tag.toLowerCase()));
        } else if (!isFull) {
            onChange([...value, tag]);
        }
    };

    const startCreating = (): void => {
        setNewName(cleanName(search));
        setIsCreating(true);
    };

    const addNew = (): void => {
        if (name === "" || isFull || isChosen(name)) {
            return;
        }

        onChange([...value, existing?.label ?? name]);
        setNewName("");
        setSearch("");
        setIsCreating(false);
    };

    const changeOpen = (isOpen: boolean): void => {
        setOpen(isOpen);

        if (isOpen) {
            setSearch("");
            setNewName("");
            setIsCreating(false);
        }
    };

    return (
        <FormField id={inputId} label={label} error={error}>
            <ResponsivePopup
                open={open}
                onOpenChange={changeOpen}
                title={isCreating ? "New tag" : (label ?? "Tags")}
                trigger={
                    <button
                        type="button"
                        id={inputId}
                        aria-labelledby={label ? `${inputId}-label` : undefined}
                        aria-invalid={error ? true : undefined}
                        className={cn(
                            "cursor-pointer",
                            "flex min-h-10 w-full items-center gap-2 border bg-transparent py-1.5 text-left text-sm",
                            borderedInputClassName,
                        )}
                    >
                        {value.length === 0 ? (
                            <span className="truncate text-muted-foreground">No tags</span>
                        ) : (
                            <span className="flex min-w-0 flex-wrap gap-1.5">
                                {value.map((tag) => (
                                    <TagBadge
                                        key={tag}
                                        name={tag}
                                        color={findOption(tag)?.color ?? null}
                                    />
                                ))}
                            </span>
                        )}
                        <RiArrowDownSLine className="ml-auto size-4 shrink-0 text-muted-foreground" />
                    </button>
                }
            >
                {isCreating ? (
                    <>
                        <div className="flex flex-col gap-2">
                            <Input
                                aria-label="Tag name"
                                placeholder="e.g. trip-2026, eid"
                                className={borderedInputClassName}
                                maxLength={50}
                                autoFocus
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        addNew();
                                    }
                                }}
                            />
                            {newNameHint && (
                                <p className="text-xs text-muted-foreground">{newNameHint}</p>
                            )}
                            <p className="text-xs text-muted-foreground">
                                The tag is saved with the transaction. Set its color on the Tags
                                page.
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                className="cursor-pointer"
                                onClick={() => setIsCreating(false)}
                            >
                                <RiArrowLeftLine className="size-4" />
                                Back
                            </Button>
                            <Button
                                type="button"
                                className="flex-1 cursor-pointer"
                                disabled={name === "" || isFull || isChosen(name)}
                                onClick={addNew}
                            >
                                <RiAddLine className="size-4" />
                                Add tag
                            </Button>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="relative">
                            <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="search"
                                aria-label="Search tags"
                                placeholder="Search tags"
                                className={`${borderedInputClassName} pl-9`}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();

                                        if (matches[0]) {
                                            toggle(matches[0].label);
                                            setSearch("");
                                        }
                                    }
                                }}
                            />
                        </div>

                        <div className="-mx-2 flex min-h-0 flex-col overflow-y-auto">
                            {matches.map((option) => {
                                const isSelected = isChosen(option.label);

                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        disabled={!isSelected && isFull}
                                        className={cn(
                                            "flex cursor-pointer items-center gap-2 px-2 py-2 text-left transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50",
                                            isSelected && "bg-muted font-medium",
                                        )}
                                        onClick={() => toggle(option.label)}
                                    >
                                        <TagBadge name={option.label} color={option.color} />
                                        {isSelected && (
                                            <RiCheckLine className="ml-auto size-4 shrink-0 text-primary" />
                                        )}
                                    </button>
                                );
                            })}
                            {newTags.length + options.length === 0 && (
                                <p className="px-2 py-6 text-center text-muted-foreground">
                                    No tags yet
                                </p>
                            )}
                            {newTags.length + options.length > 0 && matches.length === 0 && (
                                <p className="px-2 py-6 text-center text-muted-foreground">
                                    No tags match "{search.trim()}"
                                </p>
                            )}
                        </div>

                        {isFull && (
                            <p className="text-xs text-muted-foreground">
                                A transaction can have up to {MAX_TAGS} tags
                            </p>
                        )}

                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                className="cursor-pointer"
                                disabled={isFull}
                                onClick={startCreating}
                            >
                                <RiAddLine className="size-4" />
                                New tag
                            </Button>
                            <Button
                                type="button"
                                className="flex-1 cursor-pointer"
                                onClick={() => setOpen(false)}
                            >
                                Done
                            </Button>
                        </div>
                    </>
                )}
            </ResponsivePopup>
        </FormField>
    );
};
