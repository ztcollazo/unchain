"use client";

import { startTransition, useActionState } from "react";
import type { Business } from "@/db/schema";
import { toggleBookmark } from "@/lib/actions";
import { BusinessCard } from "./business-card";

export const Bookmarks = ({
	bookmarks,
	userId,
}: {
	bookmarks?: Business[];
	userId?: string;
}) => {
	return (
		<div className="flex flex-col gap-8">
			<h1 className="text-5xl font-bold">Bookmarks</h1>
			<div className="grid grid-cols-2 gap-4">
				{bookmarks?.map((item) => (
					<BusinessCardWrapper
						key={item.id}
						item={item}
						bookmarks={bookmarks.map((b) => b.id)}
						userId={userId}
					/>
				))}
			</div>
		</div>
	);
};

const BusinessCardWrapper = ({
	item,
	userId,
	bookmarks,
}: {
	item: Business;
	userId?: string;
	bookmarks?: string[];
}) => {
	const toggle = toggleBookmark.bind(null, item.id);
	const [state, dispatch, isPending] = useActionState(
		toggle,
		bookmarks?.includes(item.id) ?? false,
	);

	return (
		<BusinessCard
			disabled={isPending}
			data={item}
			bookmarked={state}
			toggleBookmark={userId ? () => startTransition(dispatch) : undefined}
		/>
	);
};
