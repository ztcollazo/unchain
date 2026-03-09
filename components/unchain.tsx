"use client";

import { type StreamableValue, useStreamableValue } from "@ai-sdk/rsc";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";
import type { Business } from "@/db/schema";
import { BusinessCard } from "./business-card";
import "streamdown/styles.css";
import { getRecommendation } from "@/lib/actions";
import { cn } from "@/lib/utils";
import { Card } from "./ui/card";

export const Unchain = ({ query }: { query: string }) => {
	const [streamedResponse, setStreamedResponse] =
		useState<
			StreamableValue<
				Partial<{
					reasoning: string;
					recommendation: Business;
					alternatives: Business[];
				}>
			>
		>();
	const [data, error, pending] = useStreamableValue(streamedResponse);

	useEffect(() => {
		navigator.geolocation.getCurrentPosition(async (geo) => {
			const res = await fetch(
				`https://nominatim.openstreetmap.org/reverse?lat=${geo.coords.latitude}&lon=${geo.coords.longitude}&format=json`,
			);
			const _json = await res.json();

			// getRecommendation(query, json.address.city ?? json.address.town ?? json.address.county, geo.coords.latitude, geo.coords.longitude)
			getRecommendation(
				query,
				"Powhatan County",
				37.50368910600919,
				-77.93314460391639,
			)
				.then(setStreamedResponse)
				.catch(toast.error);
		});
	}, [query]);

	useEffect(() => {
		console.log(data);
	}, [data]);

	useEffect(() => {
		if (error) {
			toast.error((error as Error).message);
		}
	}, [error]);

	return (
		<div className="flex flex-col gap-8">
			<h2 className="text-3xl font-bold">Your top recommendation</h2>
			<div className={cn("flex flex-col gap-8", pending && "animate-pulse")}>
				<Streamdown animated isAnimating={pending}>
					{data?.reasoning}
				</Streamdown>
				<div>
					{data?.recommendation ? (
						<BusinessCard horizontal data={data.recommendation} noBookmark />
					) : (
						<Card className="w-full h-80" />
					)}
				</div>
				{(data?.alternatives ?? []).length > 0 && (
					<>
						<h2 className="text-2xl font-bold">
							Other recommendations for you
						</h2>
						<div className="flex flex-row *:shrink-0 *:w-2/3 overflow-x-auto">
							{data?.alternatives?.map((a) => (
								<BusinessCard horizontal key={a.id} data={a} noBookmark />
							))}
						</div>
					</>
				)}
			</div>
		</div>
	);
};
