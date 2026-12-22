import { formatDateTime, formatUtcOffset } from "@/lib/formats";

export const DateTime = ({ value }: { value: string | null | undefined }) => {
    if (!value) {
        return <>{formatDateTime(value)}</>;
    }

    return (
        <>
            {formatDateTime(value, undefined, false)}
            <span className="hidden sm:inline"> ({formatUtcOffset(value)})</span>
        </>
    );
};
