import { usePage } from "@inertiajs/react";

export const useShared = () => {
    return usePage().props.shared;
};
