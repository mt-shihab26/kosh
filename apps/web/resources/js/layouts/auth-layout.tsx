import { Head } from "@inertiajs/react";
import { AuthSimpleLayout as AuthLayoutTemplate } from "@/layouts/auth/auth-simple-layout";

export const AuthLayout = ({
    title,
    description = "",
    children,
}: {
    title: string;
    description?: string;
    children: React.ReactNode;
}) => {
    return (
        <AuthLayoutTemplate title={title} description={description}>
            <Head title={title} />
            {children}
        </AuthLayoutTemplate>
    );
};
