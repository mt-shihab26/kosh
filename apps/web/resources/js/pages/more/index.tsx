import { navSections } from "@/lib/links";

import { Link, router } from "@inertiajs/react";
import { RiLogoutBoxRLine } from "@remixicon/react";
import { AppLayout } from "@/layouts/app-layout";
import { ThemeSwitch } from "@/layouts/app-layout/theme-switch";
import { LinkSection } from "@/components/elements/link-section";
import { PageHeader } from "@/components/elements/page-header";

const More = () => {
    return (
        <AppLayout title="More" breadcrumbs={[{ title: "More", href: route("more.index") }]}>
            <PageHeader title="More" description="Every other page, one tap away" />

            <div className="grid gap-6 md:grid-cols-2">
                {navSections.map((section) => (
                    <LinkSection key={section.title} title={section.title} links={section.links} />
                ))}

                <section className="flex flex-col gap-1.5">
                    <h2 className="px-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                        Theme
                    </h2>
                    <ThemeSwitch showLabels />
                </section>
            </div>

            <Link
                href={route("logout")}
                method="post"
                as="button"
                onClick={() => router.flushAll()}
                className="flex h-12 w-full cursor-pointer items-center gap-3 border px-3 text-left text-sm text-destructive transition-colors hover:bg-muted/50 active:bg-muted"
            >
                <RiLogoutBoxRLine className="size-5 shrink-0" />
                Log out
            </Link>
        </AppLayout>
    );
};

export default More;
