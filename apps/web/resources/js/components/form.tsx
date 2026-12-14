import type { ComponentProps, FormEvent } from "react";

type Props = Omit<ComponentProps<"form">, "onSubmit"> & {
    onSubmit: () => void;
};

/**
 * Native <form> that cancels the browser submit and hands control to `onSubmit`,
 * so pages can submit with useForm (e.g. `post(route("login.store"))`).
 */
export default function Form({ onSubmit, children, ...props }: Props) {
    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        onSubmit();
    };

    return (
        <form onSubmit={handleSubmit} {...props}>
            {children}
        </form>
    );
}
