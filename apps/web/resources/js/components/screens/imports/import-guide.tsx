import { useState } from "react";

import { RiDownload2Line, RiQuestionLine } from "@remixicon/react";
import { ResponsivePopup } from "@/components/elements/responsive-popup";
import { Button } from "@/components/ui/button";

import debitCreditCsv from "@assets/examples/kosh-import-debit-credit.csv?raw";
import debitCreditUrl from "@assets/examples/kosh-import-debit-credit.csv?url";
import signedCsv from "@assets/examples/kosh-import-signed.csv?raw";
import signedUrl from "@assets/examples/kosh-import-signed.csv?url";
import typeCsv from "@assets/examples/kosh-import-type.csv?raw";
import typeUrl from "@assets/examples/kosh-import-type.csv?url";

const examples = [
    {
        name: "kosh-import-signed.csv",
        title: "One amount column",
        description: "Money in is positive, money out is negative. Most banks export this way.",
        csv: signedCsv,
        url: signedUrl,
    },
    {
        name: "kosh-import-type.csv",
        title: "Amount and type columns",
        description:
            "Amounts are positive and a type column says which way the money went. Files from the Export tab look like this.",
        csv: typeCsv,
        url: typeUrl,
    },
    {
        name: "kosh-import-debit-credit.csv",
        title: "Debit and credit columns",
        description:
            "Money out in one column, money in in another, the other left empty. Pick 31/12/2026 as the date format for this one.",
        csv: debitCreditCsv,
        url: debitCreditUrl,
    },
];

const rules = [
    {
        title: "The file",
        items: [
            "A .csv file, up to 5 MB and 5,000 rows.",
            "The first row holds the column names. Every row after it is one transaction.",
            "Columns can be separated by commas, semicolons or tabs, and can come in any order. Extra columns are ignored.",
        ],
    },
    {
        title: "Date (required)",
        items: [
            "Any of 2026-12-31, 31/12/2026, 12/31/2026, 31-12-2026, 31.12.2026 or 31 Dec 2026.",
            'A time is optional: 2026-12-31 18:30. Pick the format in the next step, or leave it on "Detect automatically", which reads 03/12/2026 as 3 December unless a date like 12/31/2026 shows the month comes first.',
        ],
    },
    {
        title: "Amount (required)",
        items: [
            "In one of the three styles in the examples below.",
            "1,234.50 and 1.234,50 both work. Currency signs and spaces are ignored.",
            "Money out can be written -500, (500) or 500-.",
            "In a type column, use income or expense, credit or debit, cr or dr, deposit or withdrawal.",
        ],
    },
    {
        title: "Description and category (optional)",
        items: [
            "The description is kept as written, up to 255 characters.",
            "A category matches yours by name (Groceries) or full path (Food › Groceries, Food > Groceries or Food/Groceries). One that doesn't match is left empty.",
            "Rows without a category can take the category of your latest transaction with the same description.",
        ],
    },
    {
        title: "What happens",
        items: [
            "Every row becomes income or an expense on the account you pick. Transfers and tags aren't imported.",
            "You see a preview first. Rows with a problem are skipped, and rows that look like transactions you already have are skipped unless you tick them.",
            "The import runs in the background and you get a notification when it's done.",
        ],
    },
];

const ImportGuide = () => {
    return (
        <div className="flex flex-col gap-6 text-sm">
            <section className="flex flex-col gap-4">
                <h2 className="font-medium">How the file should look</h2>
                {rules.map((rule) => (
                    <div key={rule.title} className="flex flex-col gap-1.5">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">
                            {rule.title}
                        </h3>
                        <ul className="flex list-disc flex-col gap-1 pl-5">
                            {rule.items.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </div>
                ))}
            </section>

            <section className="flex flex-col gap-4">
                <h2 className="font-medium">Examples</h2>
                {examples.map((example) => (
                    <div key={example.name} className="flex flex-col gap-2 border p-3">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 flex-col gap-0.5">
                                <span className="font-medium">{example.title}</span>
                                <span className="text-xs text-muted-foreground">
                                    {example.description}
                                </span>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                className="shrink-0 cursor-pointer"
                                nativeButton={false}
                                aria-label={`Download ${example.name}`}
                                render={
                                    <a
                                        href={example.url}
                                        download={example.name}
                                    />
                                }
                            >
                                <RiDownload2Line className="size-4" />
                                <span className="hidden sm:inline">Download</span>
                            </Button>
                        </div>
                        <pre className="overflow-x-auto bg-muted/50 p-3 text-xs leading-relaxed">
                            {example.csv.trim()}
                        </pre>
                    </div>
                ))}
            </section>
        </div>
    );
};

export const ImportInstructions = () => {
    const [open, setOpen] = useState(false);

    return (
        <ResponsivePopup
            open={open}
            onOpenChange={setOpen}
            title="Import instructions"
            className="md:max-w-xl"
            trigger={
                <Button type="button" variant="outline" size="sm" className="shrink-0 cursor-pointer">
                    <RiQuestionLine className="size-4" />
                    Instructions
                </Button>
            }
        >
            <div className="-mx-4 min-h-0 overflow-y-auto px-4">
                <ImportGuide />
            </div>
        </ResponsivePopup>
    );
};
