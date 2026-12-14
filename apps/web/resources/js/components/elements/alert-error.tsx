import { RiErrorWarningLine } from "@remixicon/react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export const AlertError = ({ errors, title }: { errors: string[]; title?: string }) => {
    return (
        <Alert variant="destructive">
            <RiErrorWarningLine className="size-4.5" />
            <AlertTitle>{title || "Something went wrong."}</AlertTitle>
            <AlertDescription>
                <ul className="list-inside list-disc text-sm">
                    {Array.from(new Set(errors)).map((error, index) => (
                        <li key={index}>{error}</li>
                    ))}
                </ul>
            </AlertDescription>
        </Alert>
    );
};
