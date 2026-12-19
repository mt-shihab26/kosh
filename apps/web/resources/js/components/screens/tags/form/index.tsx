import type { TColor } from "@/types/enums";
import type { TTag } from "@/types/models";

import { useForm } from "@inertiajs/react";
import { useIsMobile } from "@/hooks/use-mobile";

import { Link } from "@inertiajs/react";
import { Form } from "@/components/forms/form";
import { ColorInput } from "@/components/forms/color-input";
import { TextInput } from "@/components/forms/text-input";
import { TextareaInput } from "@/components/forms/textarea-input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const TagForm = ({ tag }: { tag?: TTag }) => {
    const isMobile = useIsMobile();
    const { data, setData, transform, post, processing, errors } = useForm({
        name: tag?.name ?? "",
        color: tag?.color ?? (null as TColor | null),
        description: tag?.description ?? "",
    });

    transform((data) => ({
        ...data,
        ...(tag && { _method: "patch" }),
    }));

    const submit = (): void => {
        post(tag ? route("tags.update", tag.id) : route("tags.store"));
    };

    return (
        <Form onSubmit={submit} className="flex flex-col gap-6">
            <TextInput
                label="Name"
                name="name"
                value={data.name}
                onChange={(value) => setData("name", value)}
                error={errors.name}
                required
                maxLength={50}
                autoFocus={!isMobile}
                placeholder="e.g. trip-2026, eid"
            />

            <ColorInput
                label="Color"
                value={data.color}
                onChange={(value) => setData("color", value)}
                error={errors.color}
            />

            <TextareaInput
                label="Description"
                name="description"
                value={data.description}
                onChange={(value) => setData("description", value)}
                error={errors.description}
                placeholder="e.g. Spending on the December trip to Sylhet"
            />

            <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 -mx-4 flex items-center gap-3 border-t bg-background px-4 py-3 sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:p-0">
                <Button
                    className="flex-1 cursor-pointer sm:flex-none"
                    type="submit"
                    disabled={processing}
                >
                    {processing && <Spinner />}
                    {tag ? "Save changes" : "Create tag"}
                </Button>
                <Button
                    className="hidden cursor-pointer sm:inline-flex"
                    variant="ghost"
                    nativeButton={false}
                    render={
                        <Link href={tag ? route("tags.show", tag.id) : route("tags.index")} />
                    }
                >
                    Cancel
                </Button>
            </div>
        </Form>
    );
};
