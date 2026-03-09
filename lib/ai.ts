import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import {
	type AsyncIterableStream,
	type DeepPartial,
	Output,
	stepCountIs,
	streamText,
	tool,
} from "ai";
import { and, between, eq } from "drizzle-orm";
import z from "zod";
import { db } from "@/db";
import { business, type Category, categories } from "@/db/schema";
import { getBoundingBox, haversineDistance } from "./utils";

/**
 * This is the output that the AI returns
 */
const outputSchema = z.object({
	recommendation: z.string().describe("The id of the recommended business"),
	reasoning: z
		.string()
		.describe("The reasons that the business is recommended"),
	alternatives: z
		.array(z.string())
		.min(0)
		.max(5)
		.describe(
			"An array of business ids for alternative recommended businesses. This can be anywhere from 0-5 businesses.",
		),
});

/**
 * This is the output type that the AI returns
 */
export type AIOutput = z.infer<typeof outputSchema>;

/**
 * This is the schema that the AI uses to parse and recommend businesses
 */
const businessSchema = z.object({
	id: z.string().nonempty().describe("The id of the business"),
	name: z.string().nonempty().describe("The name of the business"),
	description: z.string().describe("The description of the business"),
	priceRange: z
		.string()
		.describe("The price range of the business, on a scale from $-$$$$"),
	rating: z.number().describe("The business's overall rating"),
	lat: z.number().nonoptional().describe("The business's latitude"),
	lng: z.number().nonoptional().describe("The business's longitude"),
	distance: z
		.number()
		.positive()
		.nonoptional()
		.describe("The business's distance from the user"),
});

const openrouter = createOpenRouter({
	apiKey: process.env.OPENROUTER_API_KEY ?? "",
});

/**
 * @function findLocalAlternative
 * @param chain
 * @param city
 * @param lat
 * @param lng
 * @returns
 *
 * Given a chain and location, query the database for local businesses in the same category, provide a recommendation, and give a reasoning.
 * This returns a stream so that output can be streamed to the client.
 */
export const findLocalAlternative = (
	chain: string,
	city: string,
	lat: number,
	lng: number,
): AsyncIterableStream<DeepPartial<AIOutput>> => {
	const response = streamText({
		model: openrouter("openai/gpt-oss-20b:free"),
		stopWhen: stepCountIs(4),
		system: `You are a local business recommendation assistant. 
        When a user mentions a chain business, determine that chain business's category and use the getLocalRecommendations tool to find similar local businesses in that category.
        Determine the top local option from the local recommendations provided by the getLocalRecommendations tool based on its description and rating, and present the result with a warm and concise explanation of why it would be a good match and what makes it special.
        Provide several alternative options as well at the end, but do not provide any reasoning or descriptions of those alternatives.
        User's location: ${city} (${lat}, ${lng})
        Possible categories: ${categories.join(", ")}
        Return your answer in JSON format, following this structure:
        {
            "recommendation": "<id of recommended business>",
            "reasoning": "<reason for selecting that business (basic Markdown allowed)>",
            "alternatives": ["<list of business id's of alternatives>"]
        }`,
		prompt: `What is the best local alternative to ${chain}?`,
		tools: {
			getLocalRecommendations: tool({
				description:
					"Search the database for local businesses by category, location, and distance.",
				inputSchema: z.object({
					category: z.enum(categories),
					lat: z.number(),
					lng: z.number(),
					radiusMiles: z.number().default(10),
					limit: z.number().default(5),
				}),
				execute: async ({ category, lat, lng, radiusMiles, limit }) => {
					return await getLocalRecommendations(
						category,
						lat,
						lng,
						radiusMiles,
						limit,
					);
				},
			}),
		},
		output: Output.object({
			schema: outputSchema,
		}),
	});

	return response.partialOutputStream;
};

/**
 * @function getLocalRecommendations
 * @param category
 * @param lat
 * @param lng
 * @param radiusMiles
 * @param limit
 * @returns
 *
 * This is the tool used by the AI to query the database for businesses in the same category as the chain in a specific location.
 */
const getLocalRecommendations = async (
	category: Category,
	lat: number,
	lng: number,
	radiusMiles: number,
	limit: number,
): Promise<z.infer<typeof businessSchema>[]> => {
	const { maxLat, minLat, maxLng, minLng } = getBoundingBox(
		lat,
		lng,
		radiusMiles,
	);

	const res = await db
		.select({
			id: business.id,
			name: business.name,
			description: business.description,
			priceRange: business.priceRange,
			rating: business.rating,
			lat: business.latitude,
			lng: business.longitude,
		})
		.from(business)
		.where(
			and(
				eq(business.category, category),
				between(business.latitude, minLat, maxLat),
				between(business.longitude, minLng, maxLng),
			),
		);

	return res
		.map((r) => ({
			...r,
			description: r.description ?? "",
			priceRange: r.priceRange ?? "",
			distance: haversineDistance(lat, lng, r.lat ?? 0, r.lng ?? 0),
			rating: r.rating ?? 0,
			lat: r.lat ?? 0, // These next two don't matter since they will always exist due to SQL
			lng: r.lng ?? 0,
		}))
		.filter((r) => r.distance <= radiusMiles)
		.sort((a, b) => a.distance - b.distance)
		.slice(0, limit);
};
