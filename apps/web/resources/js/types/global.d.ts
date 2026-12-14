import type { route as ziggyRoute } from "ziggy-js";
import type { TUser } from "./models";

declare global {
    var route: typeof ziggyRoute;
}

declare module "react" {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module "@inertiajs/core" {
    export interface InertiaConfig {
        sharedPageProps: {
            shared: {
                name: string;
                sidebarOpen: boolean;
                auth: {
                    user: TUser;
                };
                flash: Record<"success" | "error" | "warning" | "info", string | null>;
            };
        };
    }
}
