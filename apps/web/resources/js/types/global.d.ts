import type { route as ziggyRoute } from "ziggy-js";
import type { TCurrency } from "./enums";
import type { TNotification, TUser } from "./models";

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
                cashBalances: Partial<Record<TCurrency, string>>;
                notifications: {
                    unread: number;
                    latest: TNotification[];
                };
                auth: {
                    user: TUser;
                };
                flash: Record<"success" | "error" | "warning" | "info" | "undo", string | null>;
            };
        };
    }
}
