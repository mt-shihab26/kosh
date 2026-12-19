import type { RemixiconComponentType } from "@remixicon/react";

import { RiFileLine, RiFilePdf2Line, RiImageLine } from "@remixicon/react";

export const isImageFile = (mimeType: string | null | undefined): boolean =>
    mimeType?.startsWith("image/") ?? false;

export const fileIconFor = (mimeType: string | null | undefined): RemixiconComponentType => {
    if (mimeType === "application/pdf") {
        return RiFilePdf2Line;
    }

    return isImageFile(mimeType) ? RiImageLine : RiFileLine;
};
