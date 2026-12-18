import { useState } from "react";
import { cn } from "@/lib/utils";
import { usePage } from "@inertiajs/react";

import { Link } from "@inertiajs/react";
import { RiCheckboxCircleFill, RiCheckboxBlankCircleLine, RiCloseLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";

const DISMISSED_KEY = "welcome-guide-dismissed";

export const WelcomeGuide = ({
    setup,
}: {
    setup: { account: boolean; category: boolean; transaction: boolean };
}) => {
    const { auth } = usePage().props.shared;
    const [isDismissed, setIsDismissed] = useState(
        () => typeof localStorage !== "undefined" && localStorage.getItem(DISMISSED_KEY) === "1",
    );

    const steps = [
        {
            title: "Add an account",
            description:
                "Cash in hand, a bank account or a mobile wallet like bKash, with its current balance.",
            href: route("accounts.create"),
            action: "Add account",
            isDone: setup.account,
        },
        {
            title: "Set up categories",
            description: "Groups like Food, Rent or Salary, so you can see where your money goes.",
            href: route("categories.create"),
            action: "Add category",
            isDone: setup.category,
        },
        {
            title: "Record a transaction",
            description:
                "Log income, an expense or a transfer between accounts. Press N anywhere to start one.",
            href: route("transactions.create"),
            action: "Add transaction",
            isDone: setup.transaction,
        },
    ];

    const doneCount = steps.filter((step) => step.isDone).length;

    if (isDismissed || doneCount === steps.length) {
        return null;
    }

    const dismiss = (): void => {
        localStorage.setItem(DISMISSED_KEY, "1");
        setIsDismissed(true);
    };

    return (
        <div className="flex flex-col border">
            <div className="h-1 bg-muted">
                <div
                    className="h-full bg-primary transition-[width]"
                    style={{ width: `${(doneCount / steps.length) * 100}%` }}
                />
            </div>
            <div className="flex items-start justify-between gap-4 border-b p-4">
                <div className="flex flex-col gap-1">
                    <span className="font-medium">
                        Welcome{auth.user ? `, ${auth.user.name.split(" ")[0]}` : ""}! Let's get you
                        set up
                    </span>
                    <span className="text-sm text-muted-foreground">
                        {doneCount} of {steps.length} done · Press Ctrl/⌘ K any time to jump around
                    </span>
                </div>
                <Button
                    className="cursor-pointer"
                    variant="ghost"
                    size="icon"
                    aria-label="Dismiss welcome guide"
                    onClick={dismiss}
                >
                    <RiCloseLine className="size-4" />
                </Button>
            </div>
            <ol className="flex flex-col divide-y">
                {steps.map((step) => (
                    <li key={step.title} className="flex items-center gap-4 p-4">
                        {step.isDone ? (
                            <RiCheckboxCircleFill className="size-5 shrink-0 text-success" />
                        ) : (
                            <RiCheckboxBlankCircleLine className="size-5 shrink-0 text-muted-foreground" />
                        )}
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <span
                                className={cn(
                                    "font-medium",
                                    step.isDone && "text-muted-foreground line-through",
                                )}
                            >
                                {step.title}
                            </span>
                            <span className="text-sm text-muted-foreground">
                                {step.description}
                            </span>
                        </div>
                        {!step.isDone && (
                            <Button
                                className="shrink-0 cursor-pointer"
                                variant="outline"
                                nativeButton={false}
                                render={<Link href={step.href} />}
                            >
                                {step.action}
                            </Button>
                        )}
                    </li>
                ))}
            </ol>
        </div>
    );
};
