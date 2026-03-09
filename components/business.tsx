"use client";

import { Bookmark, Clock, Plus, Star } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { User } from "better-auth";
import { startTransition, useActionState } from "react";
import type { Business as BusinessType, Review } from "@/db/schema";
import { toggleBookmark } from "@/lib/actions";
import { cn } from "@/lib/utils";
import { ReviewCard } from "./review-card";
import { ReviewForm } from "./review-form";
import { Button } from "./ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "./ui/dialog";

export const Business = ({
	business,
	reviews,
	bookmarked = false,
	userId,
}: {
	business: BusinessType;
	reviews: (Review & { user: User })[];
	bookmarked?: boolean;
	userId?: string;
}) => {
	const toggle = toggleBookmark.bind(null, business.id);
	const [state, dispatch, isPending] = useActionState(toggle, bookmarked);

	return (
		<div className="flex flex-col gap-8">
			<div className="relative -m-16">
				<object
					type="image/png"
					className="object-cover w-full h-[50vh] overflow-hidden"
					data={business.image ?? ""}
					aria-label={business.name}
				>
					<img
						src="/placeholder.svg"
						className="w-full h-[50vh] object-cover overflow-hidden"
						alt={business.name}
					/>
				</object>
			</div>
			<div className="mt-16">
				<div className="flex justify-between items-center">
					<h1 className="text-5xl font-bold">{business.name}</h1>
					<Button
						variant="outline"
						disabled={isPending}
						onClick={userId ? () => startTransition(dispatch) : undefined}
						className={cn(state ? "border-primary text-primary" : "")}
					>
						<HugeiconsIcon icon={Bookmark} />
						Bookmark
					</Button>
				</div>
			</div>
			<div className="flex flex-col gap-8">
				<div className="flex items-center">
					{Array(Math.round(business.rating ?? 0))
						.fill(0)
						.map((_, i) => (
							<HugeiconsIcon
								key={i}
								icon={Star}
								size={24}
								className="text-yellow-300"
							/>
						))}
					{Array(5 - Math.round(business.rating ?? 0))
						.fill(0)
						.map((_, i) => (
							<HugeiconsIcon key={i} icon={Star} size={24} />
						))}
					{business.rating && (
						<p className="ml-2">
							{business.rating}{" "}
							{business.reviewCount && `(${business.reviewCount})`}
						</p>
					)}
				</div>
				<p>{business.description}</p>
			</div>
			<div className="flex justify-between w-full">
				{business.hours && (
					<p className="text-xs text-muted-foreground flex items-center gap-2">
						<HugeiconsIcon size={16} icon={Clock} />
						{business.hours}
					</p>
				)}
			</div>
			<div className="flex flex-col gap-4">
				<div className="flex flex-row justify-between items-center">
					<h2 className="text-2xl font-bold">Reviews</h2>
					{userId && (
						<Dialog>
							<DialogTrigger
								render={
									<Button variant="outline">
										<HugeiconsIcon icon={Plus} />
										Write a review
									</Button>
								}
							/>
							<DialogContent>
								<DialogHeader>
									<DialogTitle>Write a Review</DialogTitle>
									<DialogClose />
								</DialogHeader>
								<ReviewForm businessId={business.id} />
							</DialogContent>
						</Dialog>
					)}
				</div>
				{reviews.map((v) => (
					<ReviewCard key={v.id} review={v} />
				))}
			</div>
		</div>
	);
};
