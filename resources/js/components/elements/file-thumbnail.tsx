import { fileIconFor, isImageFile } from "@/lib/files";
import { cn } from "@/lib/utils";

export const FileThumbnail = ({
    mimeType,
    src,
    className,
}: {
    mimeType: string | null | undefined;
    src: string | null | undefined;
    className?: string;
}) => {
    if (src && isImageFile(mimeType)) {
        return (
            <img
                src={src}
                alt=""
                loading="lazy"
                className={cn("shrink-0 bg-muted object-cover", className)}
            />
        );
    }

    const Icon = fileIconFor(mimeType);

    return (
        <div
            className={cn(
                "flex shrink-0 items-center justify-center bg-muted text-muted-foreground",
                className,
            )}
        >
            <Icon className="size-1/2 max-h-6 max-w-6" />
        </div>
    );
};
