import { pagesLinks } from "@/lib/links";

import { LinkSection } from "@/components/elements/link-section";
import { PageHeader } from "@/components/elements/page-header";
import { AppLayout } from "@/components/layouts/app-layout";
import { InstallApp } from "@/components/screens/general/more/install-app";

const columns = [
    pagesLinks.filter((group) => group.label !== "Settings"),
    pagesLinks.filter((group) => group.label === "Settings"),
];

const More = () => {
    return (
        <AppLayout title="More" breadcrumbs={[{ title: "More", href: route("more.index") }]}>
            <PageHeader title="More" description="Every other page, one tap away" />
            <div className="grid items-start gap-8 lg:grid-cols-2">
                {columns.map((groups, index) => (
                    <div key={index} className="space-y-8">
                        {groups.map((group) => (
                            <section key={group.label} className="space-y-4">
                                <h2 className="text-sm font-semibold">{group.label}</h2>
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
                        {index === columns.length - 1 && <InstallApp />}
                    </div>
                ))}
            </div>
        </AppLayout>
    );
};

export default More;
