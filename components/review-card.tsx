import { Star } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { User } from "better-auth";
import type { Review } from "@/db/schema";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export const ReviewCard = ({ review }: { review: Review & { user: User } }) => {
	return (
		<Card>
			<CardHeader className="flex items-center justify-between">
				<div className="flex flex-row gap-8 items-center">
					<div className="flex items-center gap-2">
						<Avatar>
							<AvatarImage src={review.user.image ?? ""} />
							<AvatarFallback>
								{review.user.name
									.split(" ")
									.map((s) => s[0])
									.join("")}
							</AvatarFallback>
						</Avatar>
						<p className="text-md font-medium">{review.user.name}</p>
					</div>
					<div className="flex items-center">
						{Array(review.rating)
							.fill(0)
							.map((_, i) => (
								<HugeiconsIcon
									key={i}
									icon={Star}
									size={20}
									className="text-yellow-300"
								/>
							))}
						{Array(5 - review.rating)
							.fill(0)
							.map((_, i) => (
								<HugeiconsIcon key={i} icon={Star} size={20} />
							))}
					</div>
				</div>
				<p className="text-muted-foreground text-sm">
					{new Date(review.createdAt).toLocaleDateString()}
				</p>
			</CardHeader>
			<CardContent>
				<CardTitle className="text-md font-regular">{review.text}</CardTitle>
			</CardContent>
		</Card>
	);
};
