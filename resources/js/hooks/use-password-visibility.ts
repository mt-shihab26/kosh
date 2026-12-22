import { useSyncExternalStore } from "react";

let isPasswordVisible = false;

const listeners = new Set<() => void>();

/**
 * Every mounted password input subscribes, so they all share one visibility
 * state. Once the last one unmounts (e.g. the page changed) it resets to hidden.
 */
const subscribe = (listener: () => void) => {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);

        if (listeners.size === 0) {
            isPasswordVisible = false;
        }
    };
};

const getSnapshot = (): boolean => {
    return isPasswordVisible;
};

const getServerSnapshot = (): boolean => {
    return false;
};

const togglePasswordVisibility = (): void => {
    isPasswordVisible = !isPasswordVisible;
    listeners.forEach((listener) => listener());
};

export const usePasswordVisibility = (): [boolean, () => void] => {
    const isVisible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    return [isVisible, togglePasswordVisibility];
};
