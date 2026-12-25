import type { TCurrency } from "@/types/enums";
import type { TAccountOption } from "@/types/options";

import { useForm, useHttp } from "@inertiajs/react";
import { useState } from "react";
import { toast } from "sonner";

import { formatCount } from "@/lib/formats";
import { cn } from "@/lib/utils";

import { RiArrowLeftLine, RiFileTextLine, RiUploadLine } from "@remixicon/react";
import { Money } from "@/components/elements/money";
import { AccountSelectInput } from "@/components/forms/account-select-input";
import { CheckboxInput } from "@/components/forms/checkbox-input";
import { FileUpload } from "@/components/forms/file-upload";
import { InputError } from "@/components/forms/input-error";
import { SelectInput } from "@/components/forms/select-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import { ImportInstructions } from "./import-guide";

type TAmountStyle = "signed" | "type" | "split";

type TImportData = {
    file: File | null;
    account_id: string;
    date: string;
    date_format: string;
    amount_style: TAmountStyle;
    amount: string;
    type: string;
    debit: string;
    credit: string;
    description: string;
    category: string;
    guess_categories: boolean;
    skip: number[];
};

type TColumns = {
    header: string[];
    sample: string[][];
    total: number;
    mapping: Record<
        "date" | "amount" | "type" | "debit" | "credit" | "description" | "category",
        number | null
    > & { amount_style: TAmountStyle };
};

type TPreviewRow = {
    row: number;
    date: string;
    type: "income" | "expense";
    amount: string;
    description: string | null;
    category: string | null;
};

type TPreview = {
    currency: TCurrency;
    total: number;
    valid: number;
    categorized: number;
    invalidCount: number;
    invalid: { row: number; error: string }[];
    duplicates: (TPreviewRow & { existing: string })[];
    sample: TPreviewRow[];
};

const amountStyleOptions: { value: TAmountStyle; label: string }[] = [
    { value: "signed", label: "One amount column, negative for money out" },
    { value: "type", label: "Amount column and a type column" },
    { value: "split", label: "Separate debit and credit columns" },
];

const columnValue = (index: number | null): string => (index === null ? "" : String(index));

const PreviewRow = ({ row, currency }: { row: TPreviewRow; currency: TCurrency }) => (
    <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate font-medium">{row.description ?? "No description"}</span>
            <span className="truncate text-xs text-muted-foreground">
                Row {row.row} · {row.date}
                {row.category && ` · ${row.category}`}
            </span>
        </div>
        <span
            className={cn(
                "shrink-0 font-medium tabular-nums",
                row.type === "income" ? "text-income" : "text-expense",
            )}
        >
            <Money
                amount={Number(row.amount)}
                currency={currency}
                isPositive={row.type === "income"}
            />
        </span>
    </div>
);

const showErrors = {
    onHttpException: (): void => {
        toast.error("Something went wrong. Please try again.");
    },
    onNetworkError: (): void => {
        toast.error("Couldn't connect. Check your connection and try again.", { id: "connection" });
    },
};

export const ImportForm = ({
    accounts,
    dateFormats,
    maxRows,
}: {
    accounts: TAccountOption[];
    dateFormats: Record<string, string>;
    maxRows: number;
}) => {
    const [step, setStep] = useState<"file" | "columns" | "preview">("file");
    const [columns, setColumns] = useState<TColumns | null>(null);
    const [preview, setPreview] = useState<TPreview | null>(null);
    const [included, setIncluded] = useState<number[]>([]);

    const form = useForm<TImportData>({
        file: null,
        account_id: accounts.find((account) => !account.archived)?.value ?? "",
        date: "",
        date_format: "auto",
        amount_style: "signed",
        amount: "",
        type: "",
        debit: "",
        credit: "",
        description: "",
        category: "",
        guess_categories: true,
        skip: [],
    });

    const columnsHttp = useHttp<{ file: File | null }, TColumns>({ file: null });
    const previewHttp = useHttp<TImportData, TPreview>(form.data);

    previewHttp.transform(() => form.data);

    const errors: Partial<Record<keyof TImportData, string>> = {
        ...columnsHttp.errors,
        ...previewHttp.errors,
        ...form.errors,
    };

    const readColumns = async (file: File): Promise<void> => {
        form.setData("file", file);
        columnsHttp.transform(() => ({ file }));

        try {
            const result = await columnsHttp.post(route("imports.columns"), showErrors);

            if (!result) {
                return;
            }

            setColumns(result);
            form.setData((data) => ({
                ...data,
                file,
                date: columnValue(result.mapping.date),
                amount_style: result.mapping.amount_style,
                amount: columnValue(result.mapping.amount),
                type: columnValue(result.mapping.type),
                debit: columnValue(result.mapping.debit),
                credit: columnValue(result.mapping.credit),
                description: columnValue(result.mapping.description),
                category: columnValue(result.mapping.category),
            }));
            setStep("columns");
        } catch {
            setColumns(null);
        }
    };

    const showPreview = async (): Promise<void> => {
        try {
            const result = await previewHttp.post(route("imports.preview"), showErrors);

            if (!result) {
                return;
            }

            setPreview(result);
            setIncluded([]);
            setStep("preview");
        } catch {
            setPreview(null);
        }
    };

    const skip = preview
        ? preview.duplicates.map((row) => row.row).filter((row) => !included.includes(row))
        : [];
    const toImport = preview ? preview.valid - skip.length : 0;

    const runImport = (): void => {
        form.transform((data) => ({ ...data, skip }));
        form.post(route("imports.store"));
    };

    if (step === "file" || columns === null) {
        return (
            <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                    <p className="text-sm text-muted-foreground">
                        Import transactions from your bank's CSV export. The first row must hold the
                        column names. You'll match the columns and see a preview before anything is
                        imported.
                    </p>
                    <ImportInstructions />
                </div>
                <FileUpload
                    label="CSV file"
                    accept=".csv,text/csv"
                    hint={`Up to 5 MB and ${maxRows.toLocaleString()} rows`}
                    error={errors.file}
                    onChange={([file]) => file && readColumns(file)}
                />
                {columnsHttp.processing && (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Spinner /> Reading the file…
                    </p>
                )}
            </div>
        );
    }

    const columnOptions = columns.header.map((name, index) => ({
        value: String(index),
        label: name || `Column ${index + 1}`,
    }));
    const required = [{ value: "", label: "Choose a column" }, ...columnOptions];
    const optional = [{ value: "", label: "None" }, ...columnOptions];

    const fileSummary = (
        <div className="flex items-center gap-3 border p-3 text-sm">
            <RiFileTextLine className="size-5 shrink-0 text-muted-foreground" />
            <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{form.data.file?.name}</span>
                <span className="text-xs text-muted-foreground">
                    {formatCount(columns.total, "row")}
                </span>
            </div>
            <Button
                type="button"
                variant="ghost"
                size="sm"
                className="cursor-pointer"
                onClick={() => {
                    setStep("file");
                    setColumns(null);
                }}
            >
                Change
            </Button>
        </div>
    );

    if (step === "columns" || preview === null) {
        return (
            <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-sm font-medium">Match the columns</h2>
                    <ImportInstructions />
                </div>

                {fileSummary}

                <div className="overflow-x-auto border">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-muted/50">
                            <tr>
                                {columns.header.map((name, index) => (
                                    <th
                                        key={index}
                                        className="px-3 py-2 font-medium whitespace-nowrap"
                                    >
                                        {name || `Column ${index + 1}`}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {columns.sample.map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                    {columns.header.map((_, index) => (
                                        <td
                                            key={index}
                                            className="max-w-48 truncate px-3 py-2 whitespace-nowrap text-muted-foreground"
                                        >
                                            {row[index] ?? ""}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <AccountSelectInput
                    label="Import into"
                    accounts={accounts}
                    value={form.data.account_id}
                    error={errors.account_id}
                    onChange={(value) => form.setData("account_id", value)}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                    <SelectInput
                        label="Date column"
                        options={required}
                        value={form.data.date}
                        error={errors.date}
                        onChange={(value) => form.setData("date", value)}
                    />
                    <SelectInput
                        label="Date format"
                        options={[
                            { value: "auto", label: "Detect automatically" },
                            ...Object.entries(dateFormats).map(([value, example]) => ({
                                value,
                                label: example,
                            })),
                        ]}
                        value={form.data.date_format}
                        error={errors.date_format}
                        onChange={(value) => form.setData("date_format", value)}
                    />
                </div>

                <SelectInput<TAmountStyle>
                    label="Amounts"
                    options={amountStyleOptions}
                    value={form.data.amount_style}
                    error={errors.amount_style}
                    onChange={(value) => form.setData("amount_style", value)}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                    {form.data.amount_style === "split" ? (
                        <>
                            <SelectInput
                                label="Debit column (money out)"
                                options={required}
                                value={form.data.debit}
                                error={errors.debit}
                                onChange={(value) => form.setData("debit", value)}
                            />
                            <SelectInput
                                label="Credit column (money in)"
                                options={required}
                                value={form.data.credit}
                                error={errors.credit}
                                onChange={(value) => form.setData("credit", value)}
                            />
                        </>
                    ) : (
                        <>
                            <SelectInput
                                label="Amount column"
                                options={required}
                                value={form.data.amount}
                                error={errors.amount}
                                onChange={(value) => form.setData("amount", value)}
                            />
                            {form.data.amount_style === "type" && (
                                <SelectInput
                                    label="Type column"
                                    options={required}
                                    value={form.data.type}
                                    error={errors.type}
                                    onChange={(value) => form.setData("type", value)}
                                />
                            )}
                        </>
                    )}
                    <SelectInput
                        label="Description column"
                        options={optional}
                        value={form.data.description}
                        error={errors.description}
                        onChange={(value) => form.setData("description", value)}
                    />
                    <SelectInput
                        label="Category column"
                        options={optional}
                        value={form.data.category}
                        error={errors.category}
                        onChange={(value) => form.setData("category", value)}
                    />
                </div>

                <CheckboxInput
                    label="Guess categories from earlier transactions with the same description"
                    checked={form.data.guess_categories}
                    onChange={(checked) => form.setData("guess_categories", checked)}
                />

                <InputError message={errors.file} />

                <div className="flex gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        className="cursor-pointer"
                        onClick={() => {
                            setStep("file");
                            setColumns(null);
                        }}
                    >
                        <RiArrowLeftLine className="size-4" />
                        Back
                    </Button>
                    <Button
                        type="button"
                        className="flex-1 cursor-pointer sm:flex-none"
                        disabled={previewHttp.processing}
                        onClick={showPreview}
                    >
                        {previewHttp.processing && <Spinner />}
                        Preview
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            {fileSummary}

            <div className="grid grid-cols-2 gap-px border bg-border sm:grid-cols-4">
                {[
                    { label: "Rows", value: preview.total },
                    { label: "Ready", value: preview.valid - preview.duplicates.length },
                    { label: "Duplicates", value: preview.duplicates.length },
                    { label: "Problems", value: preview.invalidCount },
                ].map((stat) => (
                    <div key={stat.label} className="flex flex-col gap-1 bg-background p-3">
                        <span className="text-xs text-muted-foreground">{stat.label}</span>
                        <span className="text-lg font-semibold tabular-nums">
                            {stat.value.toLocaleString()}
                        </span>
                    </div>
                ))}
            </div>

            {preview.valid > 0 && (
                <p className="text-sm text-muted-foreground">
                    {preview.categorized === 0
                        ? "No rows got a category. They are imported without one."
                        : preview.categorized >= preview.valid
                          ? "Every row got a category."
                          : `${formatCount(preview.categorized, "row")} got a category. The rest are imported without one.`}
                </p>
            )}

            {preview.duplicates.length > 0 && (
                <section className="flex flex-col gap-2">
                    <h2 className="text-sm font-medium">Possible duplicates</h2>
                    <p className="text-sm text-muted-foreground">
                        These match a transaction the account already has on the same day with the
                        same amount. They are skipped unless you tick them.
                    </p>
                    <div className="flex flex-col divide-y border">
                        {preview.duplicates.map((row) => (
                            <label
                                key={row.row}
                                className="flex cursor-pointer items-start gap-3 p-3 text-sm hover:bg-muted/50"
                            >
                                <Checkbox
                                    className="mt-0.5 cursor-pointer"
                                    checked={included.includes(row.row)}
                                    onCheckedChange={(checked) =>
                                        setIncluded((current) =>
                                            checked
                                                ? [...current, row.row]
                                                : current.filter((item) => item !== row.row),
                                        )
                                    }
                                />
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    <PreviewRow row={row} currency={preview.currency} />
                                    <span className="truncate text-xs text-muted-foreground">
                                        Already have:{" "}
                                        {row.existing || "a transaction with no description"}
                                    </span>
                                </div>
                            </label>
                        ))}
                    </div>
                </section>
            )}

            {preview.invalid.length > 0 && (
                <section className="flex flex-col gap-2">
                    <h2 className="text-sm font-medium">Rows that can't be imported</h2>
                    <p className="text-sm text-muted-foreground">
                        These are skipped. Fix them in the file and import it again, or change the
                        column matching.
                    </p>
                    <div className="flex max-h-64 flex-col divide-y overflow-y-auto border">
                        {preview.invalid.map((row) => (
                            <div key={row.row} className="flex gap-3 p-3 text-sm">
                                <span className="shrink-0 text-muted-foreground tabular-nums">
                                    Row {row.row}
                                </span>
                                <span className="text-destructive">{row.error}</span>
                            </div>
                        ))}
                    </div>
                    {preview.invalidCount > preview.invalid.length && (
                        <p className="text-xs text-muted-foreground">
                            And {(preview.invalidCount - preview.invalid.length).toLocaleString()}{" "}
                            more.
                        </p>
                    )}
                </section>
            )}

            {preview.sample.length > 0 && (
                <section className="flex flex-col gap-2">
                    <h2 className="text-sm font-medium">First rows to import</h2>
                    <div className="flex flex-col divide-y border">
                        {preview.sample.map((row) => (
                            <div key={row.row} className="flex p-3 text-sm">
                                <PreviewRow row={row} currency={preview.currency} />
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <InputError message={errors.file ?? errors.account_id} />

            <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 -mx-4 flex items-center gap-3 border-t bg-background px-4 py-3 sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:p-0">
                <Button
                    type="button"
                    variant="outline"
                    className="cursor-pointer"
                    onClick={() => setStep("columns")}
                >
                    <RiArrowLeftLine className="size-4" />
                    Back
                </Button>
                <Button
                    type="button"
                    className="flex-1 cursor-pointer sm:flex-none"
                    disabled={toImport === 0 || form.processing}
                    onClick={runImport}
                >
                    {form.processing ? <Spinner /> : <RiUploadLine className="size-4" />}
                    {toImport === 0
                        ? "Nothing to import"
                        : `Import ${formatCount(toImport, "transaction")}`}
                </Button>
            </div>
        </div>
    );
};
