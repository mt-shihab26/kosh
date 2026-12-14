import type { ReactNode } from "react";

import { Head } from "@inertiajs/react";
import { AuthSimpleLayout } from "./auth-simple-layout";

export const AuthLayout = ({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) => {
    return (
        <AuthSimpleLayout title={title} description={description}>
            <Head title={title} />
            {children}
        </AuthSimpleLayout>
    );
};
