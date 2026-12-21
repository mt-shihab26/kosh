import { navSections } from "@/lib/links";

import { AppLayout } from "@/layouts/app-layout";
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
            </div>
        </AppLayout>
    );
};

export default More;
