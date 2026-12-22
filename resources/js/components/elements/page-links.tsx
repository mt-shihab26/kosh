import { Link } from "@inertiajs/react";
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const PageLinks = ({
    paginator,
    className,
}: {
    paginator: {
        total: number;
        from: number | null;
        to: number | null;
        prev_page_url: string | null;
        next_page_url: string | null;
        links: { url: string | null; label: string; active: boolean }[];
    };
    className?: string;
}) => {
    const pages = paginator.links.slice(1, -1);
    const currentPage = pages.find((page) => page.active)?.label;
    const lastPage = pages.at(-1)?.label;

    return (
        <div className={cn("flex flex-wrap items-center justify-between gap-4", className)}>
            <p className="text-sm text-muted-foreground">
                Showing {paginator.from}–{paginator.to} of {paginator.total}
            </p>
            <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1">
                <Button
                    className="cursor-pointer"
                    variant="ghost"
                    size="icon"
                    aria-label="Previous page"
                    disabled={!paginator.prev_page_url}
                    nativeButton={false}
                    render={
                        paginator.prev_page_url ? (
                            <Link href={paginator.prev_page_url} preserveScroll />
                        ) : (
                            <span />
                        )
                    }
                >
                    <RiArrowLeftSLine className="size-4" />
                </Button>
                <span className="px-2 text-sm tabular-nums sm:hidden">
                    {currentPage} / {lastPage}
                </span>
                {pages.map((page, index) =>
                    page.url === null ? (
                        <span
                            key={`gap-${index}`}
                            className="hidden size-9 items-center justify-center text-sm text-muted-foreground sm:flex"
                        >
                            …
                        </span>
                    ) : (
                        <Button
                            key={page.label}
                            className="hidden cursor-pointer tabular-nums sm:inline-flex"
                            variant={page.active ? "outline" : "ghost"}
                            size="icon"
                            aria-current={page.active ? "page" : undefined}
                            nativeButton={false}
                            render={<Link href={page.url} preserveScroll />}
                        >
                            {page.label}
                        </Button>
                    ),
                )}
                <Button
                    className="cursor-pointer"
                    variant="ghost"
                    size="icon"
                    aria-label="Next page"
                    disabled={!paginator.next_page_url}
                    nativeButton={false}
                    render={
                        paginator.next_page_url ? (
                            <Link href={paginator.next_page_url} preserveScroll />
                        ) : (
                            <span />
                        )
                    }
                >
                    <RiArrowRightSLine className="size-4" />
                </Button>
            </nav>
        </div>
    );
};
