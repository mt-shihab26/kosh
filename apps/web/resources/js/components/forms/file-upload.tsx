import { useId, useState } from "react";
import { RiUploadCloud2Line } from "@remixicon/react";
import { cn } from "@/lib/utils";

import { FormField } from "./form-field";

/**
 * A drop zone that picks files by click or drag and drop, and hands them over as they are chosen.
 */
export const FileUpload = ({
    id,
    label,
    error,
    className,
    accept,
    multiple = false,
    hint,
    onChange,
}: {
    id?: string;
    label?: string;
    error?: string;
    className?: string;
    accept?: string;
    multiple?: boolean;
    hint?: string;
    onChange: (files: File[]) => void;
}) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [isDragging, setIsDragging] = useState(false);

    const choose = (list: FileList | null): void => {
        const files = Array.from(list ?? []);

        if (files.length > 0) {
            onChange(multiple ? files : files.slice(0, 1));
        }
    };

    return (
        <FormField id={inputId} label={label} error={error} className={className}>
            <label
                htmlFor={inputId}
                onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    choose(e.dataTransfer.files);
                }}
                className={cn(
                    "cursor-pointer",
                    "flex flex-col items-center gap-1 border border-dashed border-input p-4 text-center text-sm transition-colors hover:bg-muted/50 has-focus-visible:border-ring",
                    isDragging && "border-primary bg-primary/5",
                    error && "border-destructive",
                )}
            >
                <RiUploadCloud2Line className="size-5 text-muted-foreground" />
                <span className="font-medium">
                    {multiple ? "Choose files" : "Choose a file"}{" "}
                    <span className="font-normal text-muted-foreground">or drop here</span>
                </span>
                {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
                <input
                    id={inputId}
                    type="file"
                    className="sr-only"
                    accept={accept}
                    multiple={multiple}
                    aria-invalid={error ? true : undefined}
                    onChange={(e) => {
                        choose(e.target.files);
                        e.target.value = "";
                    }}
                />
            </label>
        </FormField>
    );
};
