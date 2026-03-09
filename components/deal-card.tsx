import Link from "next/link";
import type { Business, Deal } from "@/db/schema";
import { Badge } from "./ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "./ui/card";
import { Progress } from "./ui/progress";

export const DealCard = ({ data }: { data: Deal & { business: Business } }) => {
	return (
		<Card>
			<object
				type="image/png"
				className="object-cover w-full h-full aspect-16/10 overflow-hidden"
				data={data.business.image ?? ""}
				aria-label={data.business.name}
			>
				<img
					src="/placeholder.svg"
					className="w-full h-full object-cover aspect-16/10 overflow-hidden"
					alt={data.business.name}
				/>
			</object>
			<CardHeader>
				<div className="flex justify-between items-center">
					<Link href={`/businesses/${data.id}`}>
						<CardTitle>{data.business.name}</CardTitle>
					</Link>
					<Badge className="uppercase">{data.discount}</Badge>
				</div>
				<CardDescription>{data.description}</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-4 border-t pt-4">
				<p className="text-md text-green-700">Use code {data.code}</p>
				{data.claimed && data.maxClaims && (
					<div className="flex items-center gap-4">
						<Progress
							className="flex-1"
							value={data.claimed ?? 0}
							max={data.maxClaims ?? 0}
						/>
						<p className="text-xs">
							{data.claimed} / {data.maxClaims} claimed
						</p>
					</div>
				)}
			</CardContent>
			<CardFooter>
				{data.expiresAt && <p>Expires {data.expiresAt.toLocaleDateString()}</p>}
			</CardFooter>
		</Card>
	);
};
