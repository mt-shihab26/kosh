import type { TCurrency } from "@/types/enums";
import type { TCategoryOption } from "@/types/options";

import { cn } from "@/lib/utils";

import { RiAddLine, RiCloseLine } from "@remixicon/react";
import { Money } from "@/components/elements/money";
import { AmountInput } from "@/components/forms/amount-input";
import { CategoryInput } from "@/components/forms/category-input";
import { InputError } from "@/components/forms/input-error";
import { Button } from "@/components/ui/button";

export type TSplitPart = { category_id: string; amount: string };

const MAX_PARTS = 20;

export const SplitInput = ({
    parts,
    amount,
    currency,
    categories,
    errors,
    onChange,
    onCancel,
}: {
    parts: TSplitPart[];
    amount: string;
    currency: TCurrency;
    categories: TCategoryOption[];
    errors: Partial<Record<string, string>>;
    onChange: (parts: TSplitPart[]) => void;
    onCancel: () => void;
}) => {
    const total = Math.round(Number(amount || 0) * 100);
    const split = parts.reduce((sum, part) => sum + Math.round(Number(part.amount || 0) * 100), 0);
    const left = total - split;

    const changePart = (index: number, change: Partial<TSplitPart>): void => {
        onChange(parts.map((part, i) => (i === index ? { ...part, ...change } : part)));
    };

    const addPart = (): void => {
        onChange([...parts, { category_id: "", amount: left > 0 ? (left / 100).toFixed(2) : "" }]);
    };

    const removePart = (index: number): void => {
        onChange(parts.filter((_, i) => i !== index));
    };

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">Split across categories</span>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="cursor-pointer"
                    onClick={onCancel}
                >
                    Use one category
                </Button>
            </div>

            <div className="flex flex-col divide-y border">
                {parts.map((part, index) => (
                    <div key={index} className="flex flex-col gap-2 p-3">
                        <div className="flex items-start gap-2">
                            <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                                <CategoryInput
                                    id={`splits.${index}.category_id`}
                                    emptyLabel="Choose a category"
                                    categories={categories}
                                    value={part.category_id}
                                    onChange={(value) => changePart(index, { category_id: value })}
                                    error={errors[`splits.${index}.category_id`]}
                                />
                                <AmountInput
                                    name={`splits.${index}.amount`}
                                    currency={currency}
                                    value={part.amount}
                                    onChange={(value) => changePart(index, { amount: value })}
                                    error={errors[`splits.${index}.amount`]}
                                    placeholder="0.00"
                                />
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="shrink-0 cursor-pointer"
                                aria-label="Remove part"
                                disabled={parts.length <= 2}
                                onClick={() => removePart(index)}
                            >
                                <RiCloseLine className="size-4" />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex items-center justify-between gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="cursor-pointer"
                    disabled={parts.length >= MAX_PARTS}
                    onClick={addPart}
                >
                    <RiAddLine className="size-4" />
                    Add a part
                </Button>
                <span
                    className={cn(
                        "text-sm tabular-nums",
                        left === 0 ? "text-muted-foreground" : "font-medium text-expense",
                    )}
                >
                    {left === 0 ? (
                        "Adds up"
                    ) : (
                        <>
                            <Money amount={Math.abs(left) / 100} currency={currency} />
                            {left > 0 ? " left to split" : " over the amount"}
                        </>
                    )}
                </span>
            </div>

            <InputError message={errors.splits} />
        </div>
    );
};
