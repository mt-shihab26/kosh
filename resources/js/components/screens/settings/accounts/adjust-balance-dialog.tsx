import type { TAccount } from "@/types/models";

import { useForm } from "@inertiajs/react";

import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/forms/form";
import { AmountInput } from "@/components/forms/amount-input";
import { isLiability, negate } from "@/components/elements/account-balance";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const AdjustBalanceDialog = ({
    account,
    balance,
    open,
    onOpenChange,
}: {
    account: TAccount;
    balance: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) => {
    const isOwed = isLiability(account.type);
    const { data, setData, transform, post, processing, errors, reset } = useForm({
        balance: isOwed ? negate(balance) : balance,
    });

    transform((data) => ({ balance: isOwed ? negate(data.balance) : data.balance }));

    const submit = (): void => {
        post(route("accounts.adjust-balance", account.id), {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => {
                if (isOpen) {
                    reset();
                }

                onOpenChange(isOpen);
            }}
        >
            <DialogContent>
                <DialogTitle>Adjust balance</DialogTitle>
                <DialogDescription>
                    Enter what the account really holds. The difference is recorded as a balance
                    adjustment, with no category.
                </DialogDescription>

                <Form onSubmit={submit} className="flex flex-col gap-6">
                    <AmountInput
                        label={isOwed ? "Actual amount owed" : "Actual balance"}
                        name="balance"
                        currency={account.currency}
                        allowNegative={!isOwed}
                        value={data.balance}
                        onChange={(value) => setData("balance", value)}
                        error={errors.balance}
                        required
                        autoFocus
                        placeholder="e.g. 1,500.00"
                    />

                    <DialogFooter className="gap-2">
                        <DialogClose
                            render={<Button className="cursor-pointer" variant="secondary" />}
                        >
                            Cancel
                        </DialogClose>
                        <Button className="cursor-pointer" type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            Adjust balance
                        </Button>
                    </DialogFooter>
                </Form>
            </DialogContent>
        </Dialog>
    );
};
