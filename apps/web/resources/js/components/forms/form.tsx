import type { ComponentProps } from "react";

export const Form = ({
    onSubmit,
    children,
    ...props
}: Omit<ComponentProps<"form">, "onSubmit"> & {
    onSubmit: () => void;
}) => {
    return (
        <form
            onSubmit={(e): void => {
                e.preventDefault();
                onSubmit();
            }}
            {...props}
        >
            {children}
        </form>
    );
};
