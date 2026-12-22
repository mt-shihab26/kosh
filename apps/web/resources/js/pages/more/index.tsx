import { moreLinks } from "@/lib/links";

import { LinkSection } from "@/components/elements/link-section";
import { PageHeader } from "@/components/elements/page-header";
import { AppLayout } from "@/components/layouts/app-layout";

const More = () => {
    return (
        <AppLayout title="More" breadcrumbs={[{ title: "More", href: route("more.index") }]}>
            <PageHeader title="More" description="Every other page, one tap away" />
            <div className="grid gap-8 lg:grid-cols-2">
                {moreLinks.map((group, index) => (
                    <section key={index} className="space-y-4">
                        {group.label && <h2 className="text-sm font-semibold">{group.label}</h2>}
                        <div className="space-y-6">
                            {group.links.map((section) => (
                                <LinkSection
                                    key={section.label}
                                    title={section.label}
                                    links={section.links.map((link) => ({
                                        title: link.label,
                                        href: link.href,
                                        icon: link.icon,
                                    }))}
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
