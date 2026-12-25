import { router } from "@inertiajs/react";
import { useShared } from "@/hooks/use-shared";

export const useHiddenAmounts = (): {
    isHidden: boolean;
    setHidden: (isHidden: boolean) => void;
} => {
    const { user } = useShared();

    const setHidden = (isHidden: boolean): void => {
        router.patch(
            route("currency.appearance.update"),
            { hide_amounts: isHidden },
            { preserveScroll: true, preserveState: true },
        );
    };

    return { isHidden: user?.hide_amounts ?? false, setHidden };
};
