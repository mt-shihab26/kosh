import type { ComponentProps, FormEvent } from "react";

/**
 * Native <form> that cancels the browser submit and hands control to `onSubmit`,
 * so pages can submit with useForm (e.g. `post(route("login.store"))`).
 */
export const Form = ({ onSubmit, children, ...props }: Omit<ComponentProps<"form">, "onSubmit"> & {
    onSubmit: () => void;
}) => {
    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        onSubmit();
    };

    return (
        <form onSubmit={handleSubmit} {...props}>
            {children}
        </form>
    );
};
