"use client";

import { useEffect, useState } from "react";
import { type Business, categories, type Deal } from "@/db/schema";
import { searchDeals } from "@/lib/actions";
import { haversineDistance } from "@/lib/utils";
import { DealCard } from "./deal-card";
import { type Filters, Search } from "./search";

export const Deals = ({ search }: { search?: string }) => {
	const [deals, setDeals] = useState<(Deal & { business: Business })[]>([]);
	const [value, setValue] = useState(search);
	const [filters, setFilters] = useState<Filters>({});
	const [sort, setSort] = useState("default");
	const [results, setResults] = useState<(Deal & { business: Business })[]>();
	const [[lat, long], setLatLong] = useState([0, 0]);

	useEffect(() => {
		navigator.geolocation.getCurrentPosition(async (_position) => {
			// setLatLong([position.coords.latitude, position.coords.longitude])
			setLatLong([37.50368910600919, -77.93314460391639]);
			setDeals(await searchDeals(search ?? "", lat, long));
		});
	}, [lat, long, search]);

	useEffect(() => {
		setResults(
			deals
				?.filter((d) => {
					const r = d.business;
					const distance = haversineDistance(
						lat,
						long,
						r.latitude ?? 0,
						r.longitude ?? 0,
					);

					const cats = [];
					for (const cat in filters.categories) {
						if (filters.categories[cat]) {
							cats.push(cat);
						}
					}

					if (cats.length > 0 && !cats.includes(r.category ?? "")) {
						return false;
					}

					if (
						(r.priceRange ?? "$").length - 1 < (filters.price?.[0] ?? 0) ||
						(r.priceRange ?? "$").length - 1 > (filters.price?.[1] ?? 3)
					) {
						return false;
					}

					if (distance > (filters.distance ?? 50)) {
						return false;
					}

					if ((r.rating ?? 0) < (filters.rating ?? 0)) {
						return false;
					}

					return true;
				})
				.toSorted((x, y) => {
					const a = x.business;
					const b = y.business;

					const aDistance = haversineDistance(
						lat,
						long,
						a.latitude ?? 0,
						a.longitude ?? 0,
					);
					const bDistance = haversineDistance(
						lat,
						long,
						b.latitude ?? 0,
						b.longitude ?? 0,
					);

					switch (sort) {
						case "default":
							return 0;
						case "popularity":
							if (a.featured && !b.featured) {
								return -1;
							} else if (b.featured && !a.featured) {
								return 1;
							} else {
								return (b.rating ?? 0) - (a.rating ?? 0);
							}
						case "reviewsDown":
							return (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
						case "reviewsUp":
							return (a.reviewCount ?? 0) - (b.reviewCount ?? 0);
						case "ratingsDown":
							return (b.rating ?? 0) - (a.rating ?? 0);
						case "ratingsUp":
							return (a.rating ?? 0) - (b.rating ?? 0);
						case "priceUp":
							return (
								(a.priceRange ?? "$").length - (b.priceRange ?? "$").length
							);
						case "priceDown":
							return (
								(b.priceRange ?? "$").length - (a.priceRange ?? "$").length
							);
						case "distanceUp":
							return aDistance - bDistance;
						case "distanceDown":
							return bDistance - aDistance;
						default:
							return 0;
					}
				}),
		);
	}, [filters, deals, sort, lat, long]);

	return (
		<div className="flex flex-col gap-8">
			<h1 className="text-5xl font-bold">Deals</h1>
			<Search
				action="/deals"
				title="Discover Deals"
				categories={categories}
				value={value}
				onChange={setValue}
				filters={filters}
				sort={sort}
				onSortUpdate={setSort}
				onFilterUpdate={(f) =>
					setFilters({
						...filters,
						...f,
						categories: { ...filters?.categories, ...f?.categories },
					})
				}
			/>
			<div className="grid grid-cols-2 gap-4">
				{results?.map((item) => (
					<DealCard key={item.id} data={item} />
				))}
			</div>
		</div>
	);
};
