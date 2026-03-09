/**
 * **Actions**
 *
 * This file defines server actions to be called from the client throughout the project.
 */

"use server";

import { createStreamableValue } from "@ai-sdk/rsc";
import { and, between, eq, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { type Business, bookmark, business, review } from "@/db/schema";
import { findLocalAlternative } from "./ai";
import { auth } from "./auth";
import { getBoundingBox } from "./utils";

/**
 * @function toggleBookmark
 * @param businessId
 * @param bookmarked
 * @returns
 *
 * Toggles a bookmark given a business and current state.
 * It checks if the user is authenticated in the background so that it cannot be spoofed on the client side.
 */
export const toggleBookmark = async (
	businessId: string,
	bookmarked: boolean,
): Promise<boolean> => {
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	if (!session?.user.id) return false;

	if (bookmarked) {
		await db
			.delete(bookmark)
			.where(
				and(
					eq(bookmark.userId, session.user.id),
					eq(bookmark.businessId, businessId),
				),
			);
		return false;
	} else {
		await db.insert(bookmark).values({
			userId: session.user.id,
			businessId,
		});
		return true;
	}
};

/**
 * @function createReview
 * @param businessId
 * @param text
 * @param rating
 * @returns
 *
 * This takes a business, text, and rating, and adds a review for the current user.
 * It validates authentication state in the background to make sure that it cannot be spoofed on the client.
 */
export const createReview = async (
	businessId: string,
	text: string,
	rating: number,
) => {
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	if (!session?.user.id) {
		return redirect("/login");
	}

	await db.insert(review).values({
		text: text,
		rating: rating,
		businessId,
		userId: session.user.id,
	});

	revalidatePath(`/businesses/${businessId}`);
};

/**
 * @function getRecommendation
 * @param q
 * @param city
 * @param lat
 * @param lng
 * @returns
 *
 * This is a server action that creates a streamable value calling the AI model in the background, given a query and location.
 */
export async function getRecommendation(
	q: string,
	city: string,
	lat: number,
	lng: number,
) {
	const { value, update, done } = createStreamableValue<
		Partial<{
			reasoning: string;
			recommendation: Business;
			alternatives: Business[];
		}>
	>({});

	(async () => {
		let state: Partial<{
			reasoning: string;
			recommendation: Business;
			alternatives: Business[];
		}> = {};

		const stream = findLocalAlternative(q, city, lat, lng);

		// This is a test generator for testing the streaming without using AI credits
		// const stream = (async function* () {
		// 	await new Promise((resolve) => setTimeout(resolve, 1000));
		// 	yield { recommendation: "03badb20-8f7b-4598-95cc-b362c88f23c9" };
		// 	await new Promise((resolve) => setTimeout(resolve, 1000));
		// 	yield {
		// 		recommendation: "03badb20-8f7b-4598-95cc-b362c88f23c9",
		// 		reasoning:
		// 			"Rise & Grind Cafe has the highest rating (4.9) among local coffee spots and offers a full menu of espresso drinks, pastries, breakfast sandwiches, and even acai bowls and Gelati Celesti ice cream. Its focus on local artisan goods and a bright, welcoming community atmosphere makes it a warm, neighborhood-friendly alternative to Starbucks.",
		// 	};
		// 	await new Promise((resolve) => setTimeout(resolve, 1000));
		// 	yield {
		// 		recommendation: "03badb20-8f7b-4598-95cc-b362c88f23c9",
		// 		reasoning:
		// 			"Rise & Grind Cafe has the highest rating (4.9) among local coffee spots and offers a full menu of espresso drinks, pastries, breakfast sandwiches, and even acai bowls and Gelati Celesti ice cream. Its focus on local artisan goods and a bright, welcoming community atmosphere makes it a warm, neighborhood-friendly alternative to Starbucks.",
		// 		alternatives: ["8906d7a6-19c9-48e0-a6e1-4b7aef059b8d"],
		// 	};
		// })();

		for await (const object of stream) {
			if (object.recommendation && !state.recommendation) {
				state = {
					...state,
					recommendation: await db.query.business.findFirst({
						where: eq(business.id, object.recommendation),
					}),
				};
			}
			if (
				(object.alternatives && !state.alternatives) ||
				(object.alternatives &&
					state.alternatives &&
					object.alternatives.length !== state.alternatives.length)
			) {
				state = {
					...state,
					alternatives: [
						...(state.alternatives ?? []),
						...(await db.query.business.findMany({
							where: or(
								...object.alternatives.map((a) => eq(business.id, a ?? "")),
							),
						})),
					],
				};
			}
			if (
				(object.reasoning && !state.reasoning) ||
				(object.reasoning &&
					state.reasoning &&
					object.reasoning.length !== state.reasoning.length)
			) {
				state = { ...state, reasoning: object.reasoning };
			}
			update(state);
		}

		done(state);
	})();

	return value;
}

/**
 * @function searchBusinesses
 * @param query
 * @param lat
 * @param lng
 * @returns
 *
 * This is a server action to search businesses in a specific area. This gives the basic search
 * results which the explore page further filters.
 */
export const searchBusinesses = async (
	query: string,
	lat: number,
	lng: number,
) => {
	const { minLat, maxLat, minLng, maxLng } = getBoundingBox(lat, lng, 20);

	return await db.query.business.findMany({
		where: (business, { or, and, sql, between }) =>
			and(
				query
					? or(
							sql`LOWER(${business.name}) LIKE LOWER(${`%${query}%`})`,
							sql`LOWER(${business.category}) LIKE LOWER(${`%${query}%`})`,
							sql`LOWER(${business.description}) LIKE LOWER(${`%${query}%`})`,
						)
					: undefined,
				between(business.latitude, minLat, maxLat),
				between(business.longitude, minLng, maxLng),
			),
	});
};

/**
 * @function searchBusinesses
 * @param query
 * @param lat
 * @param lng
 * @returns
 *
 * This is a server action to search deals in a specific area. This gives the basic search
 * results which the deals page further filters.
 */
export const searchDeals = async (query: string, lat: number, lng: number) => {
	const { minLat, maxLat, minLng, maxLng } = getBoundingBox(lat, lng, 20);

	return await db.query.deal.findMany({
		with: {
			business: true,
		},
		where: (deal, { or, exists, eq, and, sql }) =>
			or(
				exists(
					db
						.select()
						.from(business)
						.where(
							and(
								eq(business.id, deal.businessId),
								between(business.latitude, minLat, maxLat),
								between(business.longitude, minLng, maxLng),
								or(
									sql`LOWER(${business.name}) LIKE LOWER(${`%${query}%`})`,
									sql`LOWER(${business.category}) LIKE LOWER(${`%${query}%`})`,
									sql`LOWER(${deal.title}) LIKE LOWER(${`%${query}%`})`,
									sql`LOWER(${deal.description}) LIKE LOWER(${`%${query}%`})`,
								),
							),
						),
				),
			),
	});
};

/**
 * @function validateTurnstile
 * @param token
 * @returns
 *
 * This validates that the user is not a bot using Cloudflare Turnstile and the token
 * received from the component on the login and signup pages.
 */
export const validateTurnstile = async (token: string) => {
	try {
		const header = await headers();
		const ip = (header.get("x-forwarded-for") ?? "").split(",")[0];

		const response = await fetch(
			"https://challenges.cloudflare.com/turnstile/v0/siteverify",
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					secret: process.env.TURNSTILE_SECRET_KEY ?? "",
					response: token,
					remoteip: ip,
				}),
			},
		);

		const result = await response.json();
		return result.success as boolean;
	} catch (error) {
		console.error("Turnstile validation error:", error);
		return false;
	}
};
