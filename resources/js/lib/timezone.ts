/**
 * Send the browser's timezone, such as "Asia/Dhaka", to the server in a cookie.
 *
 * Times are stored in UTC; the server uses this only to know where the user's day starts and ends.
 */
export const initializeTimezone = (): void => {
    if (typeof document === "undefined") {
        return;
    }

    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    document.cookie = `timezone=${encodeURIComponent(timezone)};path=/;max-age=${365 * 24 * 60 * 60};SameSite=Lax`;
};
