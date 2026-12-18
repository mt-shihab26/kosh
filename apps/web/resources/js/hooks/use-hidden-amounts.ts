import { useSyncExternalStore } from "react";

const STORAGE_KEY = "hide-amounts";

const listeners = new Set<() => void>();

const getSnapshot = (): boolean => {
    return typeof window !== "undefined" && localStorage.getItem(STORAGE_KEY) === "1";
};

const notify = (): void => listeners.forEach((listener) => listener());

const subscribe = (callback: () => void) => {
    listeners.add(callback);

    // Keep other tabs in step when the choice changes in one of them.
    const onStorage = (event: StorageEvent): void => {
        if (event.key === STORAGE_KEY) {
            callback();
        }
    };

    window.addEventListener("storage", onStorage);

    return () => {
        listeners.delete(callback);
        window.removeEventListener("storage", onStorage);
    };
};

/**
 * Whether amounts are masked across the app, such as "৳••••" instead of "৳12,450.00",
 * for when someone can see the screen. The choice is kept in localStorage.
 */
export const useHiddenAmounts = (): { isHidden: boolean; toggle: () => void } => {
    const isHidden = useSyncExternalStore(subscribe, getSnapshot, () => false);

    const toggle = (): void => {
        localStorage.setItem(STORAGE_KEY, isHidden ? "0" : "1");
        notify();
    };

    return { isHidden, toggle };
};
