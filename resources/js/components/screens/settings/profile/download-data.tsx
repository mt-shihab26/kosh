import { Heading } from "@/components/screens/settings/shared/heading";
import { Button } from "@/components/ui/button";
import { RiFileDownloadLine } from "@remixicon/react";

export const DownloadData = () => {
    return (
        <div className="space-y-6">
            <Heading
                variant="small"
                title="Download your data"
                description="Get a complete copy of your records and uploaded files as a ZIP file, including what is in the trash. Times are in UTC."
            />
            <Button
                className="cursor-pointer"
                variant="outline"
                nativeButton={false}
                render={<a href={route("settings.data-download")} download />}
            >
                <RiFileDownloadLine />
                Download all data
            </Button>
        </div>
    );
};
