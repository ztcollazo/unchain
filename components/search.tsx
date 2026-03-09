import {
	Filter,
	Search01Icon,
	Sorting05Icon,
	Star,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Field, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";
import {
	Popover,
	PopoverContent,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "./ui/popover";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from "./ui/select";
import { Slider } from "./ui/slider";

export interface Filters {
	price?: number[];
	categories?: {
		[key: string]: boolean;
	};
	distance?: number;
	rating?: number;
}

export const Search = ({
	action = "/explore",
	method = "GET",
	value = "",
	onChange,
	categories = [],
	title = "Discover Local Businesses",
	filters,
	onFilterUpdate,
	onSortUpdate,
	sort = "default",
}: {
	action?: string;
	method?: string;
	value?: string;
	onChange?: (value: string) => void;
	categories?: readonly string[];
	title?: string;
	onFilterUpdate?: (params: Filters) => void;
	onSortUpdate?: (sort: string) => void;
	sort?: string;
	filters?: Filters;
}) => {
	const sorts: { [key: string]: string } = {
		default: "Default",
		popularity: "Popularity",
		ratingsDown: "Ratings: High to Low",
		ratingsUp: "Ratings: Low to High",
		reviewsDown: "Reviews: High to Low",
		reviewsUp: "Reviews: Low to High",
		priceUp: "Price: Low to High",
		priceDown: "Price: High to Low",
		distanceUp: "Distance: Low to High",
		distanceDown: "Distance: High to Low",
	};

	return (
		<form action={action} method={method}>
			<Card className="p-6 w-full">
				<CardHeader className="flex items-center justify-between">
					<CardTitle>{title}</CardTitle>
					<CardAction className="gap-4 flex">
						<Popover>
							<PopoverTrigger
								render={
									<Button variant="outline">
										<HugeiconsIcon icon={Filter} />
										Filter
									</Button>
								}
							/>
							<PopoverContent>
								<PopoverHeader>
									<PopoverTitle>Filter</PopoverTitle>
								</PopoverHeader>
								<div className="flex flex-col gap-2">
									<h6 className="text-sm font-bold">Category</h6>
									<ul className="mb-2">
										{categories.map((c) => (
											<Field key={c} orientation="horizontal">
												<Checkbox
													checked={filters?.categories?.[c] ?? false}
													onCheckedChange={(checked) =>
														onFilterUpdate?.({ categories: { [c]: checked } })
													}
												/>
												<FieldLabel>{c}</FieldLabel>
											</Field>
										))}
									</ul>
									<Field className="mb-2">
										<FieldLabel className="text-sm font-bold">Price</FieldLabel>
										<Slider
											value={filters?.price ?? [0, 3]}
											onValueChange={(value) =>
												onFilterUpdate?.({ price: value as number[] })
											}
											max={3}
											step={1}
										/>
										<div className="flex text-muted-foreground text-xs -mt-2 px-1 justify-between">
											<p>$</p>
											<p>$$$$</p>
										</div>
									</Field>
									<div className="flex flex-col gap-2 mb-2">
										<h6 className="text-sm font-bold">Rating</h6>
										<div className="text-xs flex gap-1">
											<Button
												size="sm"
												variant="outline"
												className={cn(
													filters?.rating === 3 && "border-primary",
												)}
												onClick={() =>
													onFilterUpdate?.({
														rating: filters?.rating === 3 ? 0 : 3,
													})
												}
											>
												<HugeiconsIcon
													className="text-yellow-400"
													icon={Star}
												/>
												<HugeiconsIcon
													className="text-yellow-400"
													icon={Star}
												/>
												<HugeiconsIcon
													className="text-yellow-400"
													icon={Star}
												/>
												<HugeiconsIcon
													className="text-yellow-400"
													icon={Star}
												/>
												& Up
											</Button>
											<Button
												size="sm"
												variant="outline"
												className={cn(
													filters?.rating === 4 && "border-primary",
												)}
												onClick={() =>
													onFilterUpdate?.({
														rating: filters?.rating === 4 ? 0 : 4,
													})
												}
											>
												<HugeiconsIcon
													className="text-yellow-400"
													icon={Star}
												/>
												<HugeiconsIcon
													className="text-yellow-400"
													icon={Star}
												/>
												<HugeiconsIcon
													className="text-yellow-400"
													icon={Star}
												/>
												& Up
											</Button>
										</div>
									</div>
									<Field className="mb-2">
										<div className="flex justify-between items-end">
											<FieldLabel className="text-sm font-bold">
												Distance
											</FieldLabel>
											<p className="text-muted-foreground text-xs pr-1">
												{filters?.distance ?? 10} mi
											</p>
										</div>
										<Slider
											value={filters?.distance ?? 10}
											onValueChange={(v) =>
												onFilterUpdate?.({ distance: v as number })
											}
											max={20}
											step={1}
										/>
										<div className="flex text-muted-foreground text-xs -mt-2 px-1 justify-between">
											<p>0 mi</p>
											<p>20 mi</p>
										</div>
									</Field>
								</div>
							</PopoverContent>
						</Popover>
						<Select
							onValueChange={(value) => onSortUpdate?.(value ?? "Default")}
							value={sort}
							items={sorts}
						>
							<SelectTrigger showArrow={false} className="w-full max-w-48">
								<HugeiconsIcon
									className="text-foreground font-medium"
									icon={Sorting05Icon}
								/>
								<SelectValue className="text-foreground font-medium">
									{(value: string | null) => sorts[value ?? ""] ?? "Sort"}
								</SelectValue>
							</SelectTrigger>
							<SelectContent className="w-max" alignItemWithTrigger={false}>
								<SelectGroup>
									<SelectLabel>Sort By</SelectLabel>
									{Object.keys(sorts).map((item) => (
										<SelectItem key={item} value={item}>
											{sorts[item]}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>
					</CardAction>
				</CardHeader>
				<CardContent>
					<Field orientation="horizontal">
						<Input
							name="q"
							value={value ?? undefined}
							placeholder="Search"
							onChange={(e) => onChange?.(e.currentTarget.value)}
						/>
						<Button type="submit">
							<HugeiconsIcon icon={Search01Icon} />
							Search
						</Button>
					</Field>
				</CardContent>
			</Card>
		</form>
	);
};
