import { router, usePage } from "@inertiajs/react";

export const useHiddenAmounts = (): {
    isHidden: boolean;
    setHidden: (isHidden: boolean) => void;
} => {
    const { auth } = usePage().props.shared;

    const setHidden = (isHidden: boolean): void => {
        router.patch(
            route("settings.appearance.update"),
            { hide_amounts: isHidden },
            { preserveScroll: true, preserveState: true },
        );
    };

    return { isHidden: auth.user?.hide_amounts ?? false, setHidden };
};
