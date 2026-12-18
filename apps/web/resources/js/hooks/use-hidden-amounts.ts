import { router, usePage } from "@inertiajs/react";

/**
 * Whether amounts are masked across the app, such as "৳••••" instead of "৳12,450.00",
 * for when someone can see the screen. The choice is saved on the user, so it follows
 * them to every device, and is changed in Settings → Appearance.
 */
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
