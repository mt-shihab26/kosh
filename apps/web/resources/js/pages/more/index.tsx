import { moreLinks } from "@/lib/links";

import { LinkSection } from "@/components/elements/link-section";
import { PageHeader } from "@/components/elements/page-header";
import { AppLayout } from "@/layouts/app-layout";

const More = () => {
    return (
        <AppLayout title="More" breadcrumbs={[{ title: "More", href: route("more.index") }]}>
            <PageHeader title="More" description="Every other page, one tap away" />
            <div className="grid gap-8 lg:grid-cols-2">
                {moreLinks.map((group) => (
                    <section key={group.label} className="space-y-4">
                        <h2 className="text-sm font-semibold">{group.label}</h2>
                        <div className="space-y-6">
                            {group.links.map((section) => (
                                <LinkSection
                                    key={section.title}
                                    title={section.title}
                                    links={section.links}
                                />
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </AppLayout>
    );
};

export default More;
