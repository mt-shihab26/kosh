import type { TAccount, TCategory, TFile, TTransaction } from "@/types/models";

import { formatFileSize, formatShortDateTime, formatTransactionTitle } from "@/lib/formats";

import { Link } from "@inertiajs/react";
import { FileThumbnail } from "@/components/elements/file-thumbnail";
import { TransactionAmount } from "@/components/screens/tracking/transactions/amount";
import { TransactionIcon } from "@/components/screens/tracking/transactions/icon";

export const AttachmentRow = ({
    attachment,
}: {
    attachment: TFile & {
        fileable:
            | (TTransaction & {
                  account: Pick<TAccount, "id" | "name" | "currency">;
                  category:
                      | (Pick<TCategory, "id" | "name" | "color" | "icon"> & {
                            logo: TFile | null;
                        })
                      | null;
                  transaction:
                      | (Pick<TTransaction, "id" | "account_id"> & {
                            account: Pick<TAccount, "id" | "name">;
                        })
                      | null;
              })
            | null;
    };
}) => {
    const transaction = attachment.fileable;
    return (
        <li className="flex flex-col gap-3 p-4">
            <a
                href={attachment.url}
                target="_blank"
                rel="noreferrer"
                className="group flex min-w-0 items-center gap-3"
            >
                <FileThumbnail
                    mimeType={attachment.mime_type}
                    src={attachment.thumbnail_url}
                    className="size-12"
                />
                <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate font-medium underline-offset-4 group-hover:underline">
                        {attachment.name}
                    </span>
                    <span className="truncate text-xs text-muted-foreground sm:text-sm">
                        {attachment.extension.toUpperCase()} · {formatFileSize(attachment.size)} ·{" "}
                        {formatShortDateTime(attachment.created_at)}
                    </span>
                </div>
            </a>

            {transaction && (
                <Link
                    href={route("transactions.show", transaction.id)}
                    className="flex min-w-0 items-center gap-3 border p-2 transition-colors hover:bg-muted/50"
                >
                    <TransactionIcon
                        transaction={transaction}
                        category={transaction.category}
                        className="size-8"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-sm font-medium">
                            {formatTransactionTitle({
                                ...transaction,
                                otherAccountName: transaction.transaction?.account.name ?? null,
                            })}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                            {formatShortDateTime(transaction.occurred_at)} ·{" "}
                            {transaction.account.name}
                        </span>
                    </div>
                    <TransactionAmount
                        transaction={transaction}
                        currency={transaction.account.currency}
                        className="shrink-0 text-sm"
                    />
                </Link>
            )}
        </li>
    );
};
