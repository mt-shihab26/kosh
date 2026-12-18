import type { ComponentProps } from "react";

import { useId, useState } from "react";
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
    files,
    onAdd,
    onRemove,
}: {
    id?: string;
    label?: string;
    error?: string;
    hint?: string;
    files: ComponentProps<typeof FileList>["files"];
    onAdd: (files: File[]) => void;
    onRemove: (id: string) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [open, setOpen] = useState(false);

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
                        <FileList files={files} onRemove={onRemove} />
                    </div>
                )}

                <Button type="button" className="cursor-pointer" onClick={() => setOpen(false)}>
                    Done
                </Button>
            </ResponsivePopup>
        </FormField>
    );
};
