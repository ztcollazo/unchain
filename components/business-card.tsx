import { Bookmark, Clock, Star } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import type { Business } from "@/db/schema";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "./ui/card";

export const BusinessCard = ({
	data,
	bookmarked = false,
	toggleBookmark,
	disabled = false,
	noBookmark = false,
	horizontal = false,
}: {
	data: Business;
	bookmarked?: boolean;
	toggleBookmark?: () => void;
	disabled?: boolean;
	noBookmark?: boolean;
	horizontal?: boolean;
}) => {
	return (
		<Card horizontal={horizontal}>
			<object
				type="image/png"
				className={cn(
					"object-cover w-full h-full aspect-16/10 overflow-hidden",
					horizontal && "h-full flex-1",
				)}
				data={data.image ?? ""}
				aria-label={data.name}
			>
				<img
					src="/placeholder.svg"
					className="w-full h-full object-cover aspect-16/10 overflow-hidden"
					alt={data.name}
				/>
			</object>
			<div
				className={cn(
					"flex flex-col gap-4",
					horizontal && "flex-0 min-w-1/2 py-6",
				)}
			>
				<CardHeader>
					<div className="flex justify-between items-center">
						<Link href={`/businesses/${data.id}`}>
							<CardTitle>{data.name}</CardTitle>
						</Link>

						{!noBookmark && (
							<Button
								disabled={disabled}
								onClick={toggleBookmark}
								variant="outline"
								className={cn(bookmarked ? "border-primary text-primary" : "")}
							>
								<HugeiconsIcon icon={Bookmark} />
								Bookmark
							</Button>
						)}
					</div>
				</CardHeader>
				<CardContent className="flex flex-col gap-2">
					<div className="flex items-center">
						{Array(Math.round(data.rating ?? 0))
							.fill(0)
							.map((_, i) => (
								<HugeiconsIcon
									key={i}
									icon={Star}
									size={16}
									className="text-yellow-300"
								/>
							))}
						{Array(5 - Math.round(data.rating ?? 0))
							.fill(0)
							.map((_, i) => (
								<HugeiconsIcon key={i} icon={Star} size={16} />
							))}
						{data.rating && (
							<p className="ml-2">
								{data.rating} {data.reviewCount && `(${data.reviewCount})`}
							</p>
						)}
					</div>
					<CardDescription>{data.description}</CardDescription>
				</CardContent>
				<CardFooter className="flex justify-between w-full">
					{data.hours && (
						<p className="text-xs text-muted-foreground flex items-center gap-2">
							<HugeiconsIcon size={16} icon={Clock} />
							{data.hours}
						</p>
					)}
				</CardFooter>
			</div>
		</Card>
	);
};
