import type { InertiaLinkProps } from "@inertiajs/react";

import { usePage } from "@inertiajs/react";
import { toUrl } from "@/lib/utils";

export type TIsCurrentUrlFn = (
    urlToCheck: NonNullable<InertiaLinkProps["href"]>,
    currentUrl?: string,
    startsWith?: boolean,
) => boolean;

export type TIsCurrentOrParentUrlFn = (
    urlToCheck: NonNullable<InertiaLinkProps["href"]>,
    currentUrl?: string,
) => boolean;

export type TWhenCurrentUrlFn = <TIfTrue, TIfFalse = null>(
    urlToCheck: NonNullable<InertiaLinkProps["href"]>,
    ifTrue: TIfTrue,
    ifFalse?: TIfFalse,
) => TIfTrue | TIfFalse;

export type TUseCurrentUrlReturn = {
    currentUrl: string;
    isCurrentUrl: TIsCurrentUrlFn;
    isCurrentOrParentUrl: TIsCurrentOrParentUrlFn;
    whenCurrentUrl: TWhenCurrentUrlFn;
};

export const useCurrentUrl = (): TUseCurrentUrlReturn => {
    const page = usePage();
    const currentUrlPath = new URL(
        page.url,
        typeof window !== "undefined" ? window.location.origin : "http://localhost",
    ).pathname;

    const isCurrentUrl: TIsCurrentUrlFn = (
        urlToCheck: NonNullable<InertiaLinkProps["href"]>,
        currentUrl?: string,
        startsWith: boolean = false,
    ) => {
        const urlToCompare = currentUrl ?? currentUrlPath;
        const urlString = toUrl(urlToCheck);

        const comparePath = (path: string): boolean =>
            path === urlToCompare || (startsWith && urlToCompare.startsWith(`${path}/`));

        if (!urlString.startsWith("http")) {
            return comparePath(urlString);
        }

        try {
            const absoluteUrl = new URL(urlString);

            return comparePath(absoluteUrl.pathname);
        } catch {
            return false;
        }
    };

    const isCurrentOrParentUrl: TIsCurrentOrParentUrlFn = (
        urlToCheck: NonNullable<InertiaLinkProps["href"]>,
        currentUrl?: string,
    ) => {
        return isCurrentUrl(urlToCheck, currentUrl, true);
    };

    const whenCurrentUrl: TWhenCurrentUrlFn = <TIfTrue, TIfFalse = null>(
        urlToCheck: NonNullable<InertiaLinkProps["href"]>,
        ifTrue: TIfTrue,
        ifFalse: TIfFalse = null as TIfFalse,
    ): TIfTrue | TIfFalse => {
        return isCurrentUrl(urlToCheck) ? ifTrue : ifFalse;
    };

    return {
        currentUrl: currentUrlPath,
        isCurrentUrl,
        isCurrentOrParentUrl,
        whenCurrentUrl,
    };
};
