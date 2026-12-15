import type { TColor, TIcon } from "@/types/enums";

import { useId, useState } from "react";

import { RiArrowDownSLine, RiArrowRightSLine, RiCheckLine, RiSearchLine } from "@remixicon/react";
import { cn } from "@/lib/utils";
import { formatArchivedLabel, formatPath } from "@/lib/formats";

import { borderedInputClassName, FormField } from "./form-field";
import { EntityAvatar } from "@/components/elements/entity-avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type TCategory = {
    value: string;
    name: string;
    parent: string | null;
    color: TColor | null;
    icon: TIcon | null;
    logo: string | null;
    archived?: boolean;
};

export const CategoryInput = ({
    id,
    label,
    error,
    className,
    emptyLabel,
    categories,
    value,
    onChange,
}: {
    id?: string;
    label?: string;
    error?: string;
    className?: string;
    emptyLabel: string;
    categories: TCategory[];
    value: string;
    onChange: (value: string) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [expanded, setExpanded] = useState<Set<string>>(new Set());

    const byValue = new Map(categories.map((category) => [category.value, category]));

    const pathOf = (category: TCategory): TCategory[] => {
        const path: TCategory[] = [];
        let current: TCategory | undefined = category;

        while (current) {
            path.unshift(current);
            current = current.parent ? byValue.get(current.parent) : undefined;
        }

        return path;
    };

    const selected = byValue.get(value);
    const selectedPath = selected ? pathOf(selected) : [];
    const isVisible = (category: TCategory): boolean =>
        !category.archived || selectedPath.includes(category);

    const matchesOf = (query: string): TCategory[] =>
        categories.filter(
            (category) => isVisible(category) && category.name.toLowerCase().includes(query),
        );

    const descendantsOf = (category: TCategory): TCategory[] =>
        categories
            .filter((child) => child.parent === category.value)
            .flatMap((child) => [child, ...descendantsOf(child)]);

    const query = search.trim().toLowerCase();
    const matches = query ? matchesOf(query) : [];
    const shown = new Set(
        matches.flatMap((match) => [...pathOf(match), ...descendantsOf(match)]).map((category) => category.value),
    );
    const isShown = (category: TCategory): boolean =>
        isVisible(category) && (!query || shown.has(category.value));

    /**
     * Rank how well a category's name matches the search: an exact name first, then a name that
     * starts with it, then a word that starts with it, then anywhere; ties go to the shallower, shorter name.
     */
    const rankOf = (category: TCategory): [number, number, number] => {
        const name = category.name.toLowerCase();
        const position =
            name === query ? 0 : name.startsWith(query) ? 1 : name.includes(` ${query}`) ? 2 : 3;

        return [position, pathOf(category).length, name.length];
    };

    const bestMatch = [...matches].sort((a, b) => {
        const [rankA, rankB] = [rankOf(a), rankOf(b)];

        return rankA[0] - rankB[0] || rankA[1] - rankB[1] || rankA[2] - rankB[2];
    })[0];

    const hasChildren = (category: TCategory): boolean =>
        categories.some((child) => child.parent === category.value && isShown(child));

    const tree = (parent: string | null, depth: number): { category: TCategory; depth: number }[] =>
        categories
            .filter((category) => category.parent === parent && isShown(category))
            .flatMap((category) => [
                { category, depth },
                ...(expanded.has(category.value) ? tree(category.value, depth + 1) : []),
            ]);

    const toggle = (category: TCategory): void => {
        const next = new Set(expanded);

        if (next.has(category.value)) {
            next.delete(category.value);
        } else {
            next.add(category.value);
        }

        setExpanded(next);
    };

    const rows = tree(null, 0);

    const selectedAncestors = (): Set<string> =>
        new Set(selectedPath.slice(0, -1).map((category) => category.value));

    const changeSearch = (value: string): void => {
        const nextQuery = value.trim().toLowerCase();

        setSearch(value);
        setExpanded(
            nextQuery
                ? new Set(
                      matchesOf(nextQuery).flatMap((match) =>
                          pathOf(match)
                              .slice(0, -1)
                              .map((category) => category.value),
                      ),
                  )
                : selectedAncestors(),
        );
    };

    const labelOf = (category: TCategory): string =>
        formatArchivedLabel(category.name, category.archived ?? false);

    const choose = (selectedValue: string): void => {
        onChange(selectedValue);
        setOpen(false);
    };

    const changeOpen = (isOpen: boolean): void => {
        setOpen(isOpen);

        if (isOpen) {
            setSearch("");
            setExpanded(selectedAncestors());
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
                    {selected && (
                        <EntityAvatar
                            color={selected.color}
                            icon={selected.icon}
                            logo={selected.logo}
                            fallback="tag"
                            className="size-6"
                        />
                    )}
                    <span className={cn("truncate", !selected && "text-muted-foreground")}>
                        {selected
                            ? formatPath(selectedPath.map((category) => labelOf(category)))
                            : emptyLabel}
                    </span>
                    <RiArrowDownSLine className="ml-auto size-4 shrink-0 text-muted-foreground" />
                </DialogTrigger>
                <DialogContent className="flex max-h-[80vh] flex-col gap-4">
                    <DialogTitle>{label ?? "Category"}</DialogTitle>

                    <div className="relative">
                        <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            aria-label="Search categories"
                            placeholder="Search categories"
                            className={`${borderedInputClassName} pl-9`}
                            value={search}
                            onChange={(e) => changeSearch(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && bestMatch) {
                                    e.preventDefault();
                                    choose(bestMatch.value);
                                }
                            }}
                        />
                    </div>

                    <div className="-mx-2 flex min-h-0 flex-col overflow-y-auto">
                        {!query && (
                            <CategoryRow
                                label={emptyLabel}
                                depth={0}
                                isSelected={!selected}
                                hasToggleColumn
                                onClick={() => choose("")}
                            />
                        )}
                        {rows.map(({ category, depth }) => (
                            <CategoryRow
                                key={category.value}
                                label={labelOf(category)}
                                depth={depth}
                                category={category}
                                isSelected={category.value === value}
                                isBestMatch={category === bestMatch}
                                hasToggleColumn
                                isExpanded={expanded.has(category.value)}
                                onToggle={hasChildren(category) ? () => toggle(category) : undefined}
                                onClick={() => choose(category.value)}
                            />
                        ))}
                        {query && rows.length === 0 && (
                            <p className="px-2 py-6 text-center text-muted-foreground">
                                No categories match "{search.trim()}"
                            </p>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </FormField>
    );
};

const CategoryRow = ({
    label,
    category,
    depth,
    isSelected,
    isBestMatch = false,
    hasToggleColumn,
    isExpanded,
    onToggle,
    onClick,
}: {
    label: string;
    category?: TCategory;
    depth: number;
    isSelected: boolean;
    isBestMatch?: boolean;
    hasToggleColumn: boolean;
    isExpanded?: boolean;
    onToggle?: () => void;
    onClick: () => void;
}) => {
    return (
        <div
            ref={(row) => {
                if (isBestMatch) {
                    row?.scrollIntoView({ block: "nearest" });
                }
            }}
            className={cn(
                "flex items-center transition-colors hover:bg-muted",
                isSelected && "bg-muted font-medium",
                isBestMatch && "bg-muted ring-1 ring-ring ring-inset",
            )}
        >
            <button
                type="button"
                aria-expanded={onToggle ? isExpanded : undefined}
                className={cn(
                    "cursor-pointer",
                    "flex min-w-0 flex-1 items-center gap-1 py-2 pr-2 text-left",
                )}
                style={{ paddingLeft: `${(hasToggleColumn ? 0.25 : 0.5) + depth * 1.25}rem` }}
                onClick={onToggle ?? onClick}
            >
                {onToggle ? (
                    isExpanded ? (
                        <RiArrowDownSLine className="size-4 shrink-0 text-muted-foreground" />
                    ) : (
                        <RiArrowRightSLine className="size-4 shrink-0 text-muted-foreground" />
                    )
                ) : (
                    hasToggleColumn && <span className="size-4 shrink-0" />
                )}
                {category && (
                    <EntityAvatar
                        color={category.color}
                        icon={category.icon}
                        logo={category.logo}
                        fallback="tag"
                        className="mr-1 size-6"
                    />
                )}
                <span className="truncate">{label}</span>
                {isSelected && <RiCheckLine className="ml-auto size-4 shrink-0" />}
            </button>
            {onToggle && (
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="mr-1 cursor-pointer"
                    onClick={onClick}
                >
                    Select
                </Button>
            )}
        </div>
    );
};
