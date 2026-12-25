import { useSyncExternalStore } from "react";

type TInstallPromptEvent = Event & {
    prompt: () => Promise<unknown>;
};

type TInstallState = {
    canInstall: boolean;
    isGuideOpen: boolean;
};

type TUseInstallPromptReturn = TInstallState & {
    readonly install: () => void;
    readonly setGuideOpen: (isGuideOpen: boolean) => void;
};

const listeners = new Set<() => void>();
const serverState: TInstallState = { canInstall: false, isGuideOpen: false };

let state = serverState;
let installPrompt: TInstallPromptEvent | null = null;

const subscribe = (callback: () => void) => {
    listeners.add(callback);

    return () => listeners.delete(callback);
};

const updateState = (changes: Partial<TInstallState>): void => {
    state = { ...state, ...changes };
    listeners.forEach((listener) => listener());
};

export const isStandalone = (): boolean => {
    if (typeof window === "undefined") {
        return false;
    }

    return (
        window.matchMedia("(display-mode: standalone)").matches ||
        ("standalone" in navigator && navigator.standalone === true)
    );
};

export const isIos = (): boolean =>
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

const isIosSafari = (): boolean => {
    return isIos() && /Version\/.+Safari/.test(navigator.userAgent);
};

export const initializeInstallPrompt = (): void => {
    if (typeof window === "undefined" || isStandalone()) {
        return;
    }

    if (isIosSafari()) {
        updateState({ canInstall: true });

        return;
    }

    window.addEventListener("beforeinstallprompt", (event) => {
        event.preventDefault();
        installPrompt = event as TInstallPromptEvent;
        updateState({ canInstall: true });
    });

    window.addEventListener("appinstalled", () => {
        installPrompt = null;
        updateState({ canInstall: false });
    });
};

const setGuideOpen = (isGuideOpen: boolean): void => updateState({ isGuideOpen });

const install = (): void => {
    if (!installPrompt) {
        setGuideOpen(true);

        return;
    }

    void installPrompt.prompt();
    installPrompt = null;
    updateState({ canInstall: false });
};

export const useInstallPrompt = (): TUseInstallPromptReturn => {
    const { canInstall, isGuideOpen } = useSyncExternalStore(
        subscribe,
        () => state,
        () => serverState,
    );

    return { canInstall, isGuideOpen, install, setGuideOpen } as const;
};
