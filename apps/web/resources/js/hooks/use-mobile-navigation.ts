import { useCallback } from "react";

export type TCleanupFn = () => void;

export function useMobileNavigation(): TCleanupFn {
    return useCallback(() => {
        // Remove pointer-events style from body...
        document.body.style.removeProperty("pointer-events");
    }, []);
}
