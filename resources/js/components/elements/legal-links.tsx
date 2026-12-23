import { cn } from "@/lib/utils";

const links = [
    { label: "Privacy", href: route("privacy") },
    { label: "Terms", href: route("terms") },
    { label: "Contact", href: route("contact") },
];

export const LegalLinks = ({ className }: { className?: string }) => {
    return (
        <nav
            aria-label="Legal"
            className={cn(
                "flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground",
                className,
            )}
        >
            {links.map((link) => (
                <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="cursor-pointer underline-offset-4 hover:text-foreground hover:underline"
                >
                    {link.label}
                </a>
            ))}
        </nav>
    );
};
