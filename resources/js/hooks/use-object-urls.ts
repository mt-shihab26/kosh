import { useEffect, useMemo } from "react";

export const useObjectUrls = (files: File[]): string[] => {
    const urls = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);

    useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);

    return urls;
};

export const useObjectUrl = (file: File | null | undefined): string | null => {
    const files = useMemo(() => (file ? [file] : []), [file]);

    return useObjectUrls(files)[0] ?? null;
};
