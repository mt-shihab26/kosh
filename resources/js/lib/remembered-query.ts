const KEY_PREFIX = "remembered-query:";

export const rememberQuery = (): void => {
    const params = new URLSearchParams(window.location.search);
    params.delete("page");

    sessionStorage.setItem(KEY_PREFIX + window.location.pathname, params.toString());
};

export const withRememberedQuery = <THref>(href: THref): THref | string => {
    if (typeof window === "undefined" || typeof href !== "string") {
        return href;
    }

    const url = new URL(href, window.location.origin);
    const query = url.search === "" ? sessionStorage.getItem(KEY_PREFIX + url.pathname) : null;

    return query ? `${url.pathname}?${query}` : href;
};
