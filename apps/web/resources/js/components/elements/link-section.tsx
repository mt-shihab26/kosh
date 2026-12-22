import type { TLink } from "@/types/utils";

import { toUrl } from "@/lib/utils";

import { Link } from "@inertiajs/react";
import { RiArrowRightSLine } from "@remixicon/react";

export const LinkSection = ({
    title,
    links,
    onNavigate,
}: {
    title: string;
    links: TLink[];
    onNavigate?: () => void;
}) => {
    return (
        <section className="flex flex-col gap-1.5">
            <h2 className="px-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                {title}
            </h2>
            <div className="flex flex-col divide-y border">
                {links.map((link) => (
                    <Link
                        key={toUrl(link.href)}
                        href={link.href}
                        prefetch
                        onClick={onNavigate}
                        className="flex h-12 cursor-pointer items-center gap-3 px-3 text-sm transition-colors hover:bg-muted/50 active:bg-muted"
                    >
                        {link.icon && (
                            <link.icon className="size-5 shrink-0 text-muted-foreground" />
                        )}
                        <span className="flex-1">{link.title}</span>
                        <RiArrowRightSLine className="size-5 text-muted-foreground" />
                    </Link>
                ))}
            </div>
        </section>
    );
};
