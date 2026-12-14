import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import { useForm } from "@inertiajs/react";
import { useRef } from "react";

import { Form } from "@/components/forms/form";
import { Heading } from "@/components/screens/settings/heading";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";

export const DeleteUser = () => {
    const passwordInput = useRef<HTMLInputElement>(null);

    const {
        data,
        setData,
        delete: destroy,
        processing,
        errors,
        reset,
        resetAndClearErrors,
    } = useForm({
        password: "",
    });

    const submit = (): void => {
        destroy(route("settings.profile.destroy"), {
            preserveScroll: true,
            onError: () => passwordInput.current?.focus(),
            onSuccess: () => reset(),
        });
    };

    return (
        <div className="space-y-6">
            <Heading
                variant="small"
                title="Delete account"
                description="Delete your account and all of its resources"
            />
            <div className="space-y-4 border border-red-100 bg-red-50 p-4 dark:border-red-200/10 dark:bg-red-700/10">
                <div className="relative space-y-0.5 text-red-600 dark:text-red-100">
                    <p className="font-medium">Warning</p>
                    <p className="text-sm">Please proceed with caution, this cannot be undone.</p>
                </div>

                <Dialog>
                    <DialogTrigger
                        render={
                            <Button
                                className="cursor-pointer"
                                variant="destructive"
                                data-test="delete-user-button"
                            />
                        }
                    >
                        Delete account
                    </DialogTrigger>
                    <DialogContent>
                        <DialogTitle>Are you sure you want to delete your account?</DialogTitle>
                        <DialogDescription>
                            Once your account is deleted, all of its resources and data will also be
                            permanently deleted. Please enter your password to confirm you would
                            like to permanently delete your account.
                        </DialogDescription>

                        <Form onSubmit={submit} className="space-y-6">
                            <PasswordInput
                                label="Password"
                                hideLabel
                                name="password"
                                ref={passwordInput}
                                value={data.password}
                                onChange={(value) => setData("password", value)}
                                error={errors.password}
                                placeholder="Password"
                                autoComplete="current-password"
                            />

                            <DialogFooter className="gap-2">
                                <DialogClose
                                    render={
                                        <Button
                                            className="cursor-pointer"
                                            variant="secondary"
                                            onClick={() => resetAndClearErrors()}
                                        />
                                    }
                                >
                                    Cancel
                                </DialogClose>

                                <Button
                                    className="cursor-pointer"
                                    type="submit"
                                    variant="destructive"
                                    disabled={processing}
                                    data-test="confirm-delete-user-button"
                                >
                                    Delete account
                                </Button>
                            </DialogFooter>
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
};
