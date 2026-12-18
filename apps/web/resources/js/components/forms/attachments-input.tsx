import type { ComponentProps } from "react";

import { useId, useState } from "react";
import { useObjectUrls } from "@/hooks/use-object-urls";
import { formatCount } from "@/lib/formats";
import { cn } from "@/lib/utils";

import { RiAddLine, RiAttachment2 } from "@remixicon/react";
import { FileList } from "@/components/elements/file-list";
import { ResponsivePopup } from "@/components/elements/responsive-popup";
import { Button } from "@/components/ui/button";

import { borderedInputClassName, FormField } from "./form-field";
import { FileUpload } from "./file-upload";

export const AttachmentsInput = ({
    id,
    label = "Attachments",
    error,
    hint,
    storedFiles,
    newFiles,
    onAdd,
    onRemoveStored,
    onRemoveNew,
}: {
    id?: string;
    label?: string;
    error?: string;
    hint?: string;
    storedFiles: ComponentProps<typeof FileList>["files"];
    newFiles: File[];
    onAdd: (files: File[]) => void;
    onRemoveStored: (id: string) => void;
    onRemoveNew: (index: number) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [open, setOpen] = useState(false);
    const newFileUrls = useObjectUrls(newFiles);

    const files = [
        ...storedFiles,
        ...newFiles.map((file, index) => ({
            id: `new-${index}`,
            name: file.name,
            size: file.size,
            mime_type: file.type,
            url: newFileUrls[index],
            thumbnail_url: newFileUrls[index],
        })),
    ];

    return (
        <FormField id={inputId} label={label} error={error}>
            <ResponsivePopup
                open={open}
                onOpenChange={setOpen}
                title={label}
                trigger={
                    <button
                        type="button"
                        id={inputId}
                        aria-labelledby={`${inputId}-label`}
                        aria-invalid={error ? true : undefined}
                        className={cn(
                            "cursor-pointer",
                            "flex min-h-10 w-full items-center gap-2 border bg-transparent py-1.5 text-left text-sm",
                            borderedInputClassName,
                        )}
                    >
                        <RiAttachment2 className="size-4 shrink-0 text-muted-foreground" />
                        {files.length === 0 ? (
                            <span className="truncate text-muted-foreground">No attachments</span>
                        ) : (
                            <span className="truncate">{formatCount(files.length, "file")}</span>
                        )}
                        <RiAddLine className="ml-auto size-4 shrink-0 text-muted-foreground" />
                    </button>
                }
            >
                <FileUpload multiple hint={hint} onChange={onAdd} error={error} />

                {files.length > 0 && (
                    <div className="min-h-0 overflow-y-auto">
                        <FileList
                            files={files}
                            onRemove={(id) =>
                                id.startsWith("new-")
                                    ? onRemoveNew(Number(id.slice(4)))
                                    : onRemoveStored(id)
                            }
                        />
                    </div>
                )}

                <Button type="button" className="cursor-pointer" onClick={() => setOpen(false)}>
                    Done
                </Button>
            </ResponsivePopup>
        </FormField>
    );
};
