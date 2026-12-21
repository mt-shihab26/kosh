import type { ReactNode } from "react";

import { SettingsMenu } from "./settings-menu";
import { SettingsSidebar } from "./settings-sidebar";

export const SettingsLayout = ({ children }: { children: ReactNode }) => {
    return (
        <div className="grid w-full gap-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10">
            <aside className="md:sticky md:top-20 md:self-start">
                <SettingsSidebar />
                <SettingsMenu />
            </aside>
            <section className="min-w-0 space-y-12">{children}</section>
        </div>
    );
};
