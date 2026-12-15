import type { TFile } from "@/types/models";

import { RiCloseLine, RiFileLine } from "@remixicon/react";
import { formatFileSize } from "@/lib/formats";

import { Button } from "@/components/ui/button";

type TFileItem = Pick<TFile, "id" | "name" | "size"> &
    Partial<Pick<TFile, "mime_type" | "url" | "thumbnail_url">>;

/**
 * A list of stored or chosen files, each linking to the file when it has a URL, with an
 * optional remove button.
 */
export const FileList = ({
    files,
    onRemove,
}: {
    files: TFileItem[];
    onRemove?: (id: string) => void;
}) => {
    return (
        <ul className="flex flex-col divide-y border">
            {files.map((file) => (
                <li key={file.id} className="flex items-center gap-3 p-2">
                    {file.thumbnail_url && file.mime_type?.startsWith("image/") ? (
                        <img
                            src={file.thumbnail_url}
                            alt=""
                            className="size-10 shrink-0 bg-muted object-cover"
                        />
                    ) : (
                        <div className="flex size-10 shrink-0 items-center justify-center bg-muted">
                            <RiFileLine className="size-5 text-muted-foreground" />
                        </div>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col">
                        {file.url ? (
                            <a
                                href={file.url}
                                target="_blank"
                                rel="noreferrer"
                                className="truncate text-sm font-medium underline-offset-4 hover:underline"
                            >
                                {file.name}
                            </a>
                        ) : (
                            <span className="truncate text-sm font-medium">{file.name}</span>
                        )}
                        <span className="text-xs text-muted-foreground">
                            {formatFileSize(file.size)}
                        </span>
                    </div>
                    {onRemove && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="cursor-pointer"
                            aria-label={`Remove ${file.name}`}
                            onClick={() => onRemove(file.id)}
                        >
                            <RiCloseLine className="size-4" />
                        </Button>
                    )}
                </li>
            ))}
        </ul>
    );
};
