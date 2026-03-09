"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pen, Star } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState, useTransition } from "react";
import {
	Controller,
	type ControllerFieldState,
	type ControllerRenderProps,
	useForm,
} from "react-hook-form";
import z from "zod";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { createReview } from "@/lib/actions";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { DialogClose } from "./ui/dialog";
import { Textarea } from "./ui/textarea";

const formSchema = z.object({
	text: z.string().nonempty(),
	rating: z.number().min(1).max(5),
});

export const ReviewForm = ({ businessId }: { businessId: string }) => {
	const [isPending, startTransition] = useTransition();
	const form = useForm({
		resolver: zodResolver(formSchema),
		defaultValues: {
			text: "",
			rating: 0,
		},
	});

	return (
		<form
			className="flex flex-col gap-6"
			onSubmit={form.handleSubmit(({ text, rating }) =>
				startTransition(
					async () => await createReview(businessId, text, rating),
				),
			)}
		>
			<Controller
				control={form.control}
				name="rating"
				render={({ field, fieldState }) => (
					<StarInput field={field} fieldState={fieldState} />
				)}
			/>
			<Controller
				control={form.control}
				name="text"
				render={({ field, fieldState }) => (
					<Field data-invalid={fieldState.invalid}>
						<FieldLabel htmlFor={field.name}>Review</FieldLabel>
						<Textarea
							{...field}
							id={field.name}
							aria-invalid={fieldState.invalid}
							autoComplete="off"
							placeholder="What do you think about this business?"
						/>
						{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
					</Field>
				)}
			/>
			<DialogClose
				render={
					<Button disabled={isPending} type="submit">
						<HugeiconsIcon icon={Pen} />
						Post Review
					</Button>
				}
			/>
		</form>
	);
};

const StarInput = ({
	fieldState,
	field,
}: {
	field: ControllerRenderProps<{ text: string; rating: number }, "rating">;
	fieldState: ControllerFieldState;
}) => {
	const [hovered, setHovered] = useState(0);

	return (
		<Field data-invalid={fieldState.invalid}>
			<div className="flex gap-0 w-min">
				{Array(5)
					.fill(0)
					.map((_, i) => (
						<HugeiconsIcon
							key={i}
							onClick={() => field.onChange(i + 1)}
							className={cn(
								(hovered > i || field.value > i) && "text-yellow-500",
							)}
							onMouseOver={() => setHovered(i + 1)}
							onMouseOut={() => setHovered(0)}
							size={16}
							icon={Star}
						/>
					))}
			</div>
			<input id={field.name} {...field} type="hidden" />
			{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
		</Field>
	);
};
