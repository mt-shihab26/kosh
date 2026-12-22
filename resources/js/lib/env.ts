export const env = {
    DEV: import.meta.env.DEV as boolean,
    APP_NAME: import.meta.env.VITE_APP_NAME!,
    IS_BROWSER: typeof window !== "undefined",
};
