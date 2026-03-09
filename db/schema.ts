import { relations, sql } from "drizzle-orm";
import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "@/auth-schema";

export * from "@/auth-schema";

/**
 * This is the possible values for categories that businesses can fall under.
 */
export const categories = [
	"Restaurant",
	"Cafe & Coffee",
	"Bar & Nightlife",
	"Bakery & Desserts",
	"Grocery & Market",
	"Hardware & Home Improvement",
	"Automotive & Repair",
	"Health & Wellness",
	"Beauty & Personal Care",
	"Medical & Dental",
	"Retail & Shopping",
	"Antiques & Vintage",
	"Arts & Crafts",
	"Florist & Garden",
	"Agriculture & Farm",
	"Distillery & Brewery",
	"Fitness & Recreation",
	"Golf & Country Club",
	"Contractor & Trades",
	"Real Estate",
	"Financial Services",
	"Legal Services",
	"Education & Childcare",
	"Pet Services",
	"Photography",
	"Event Venue",
	"Storage",
	"Transportation",
	"Government & Public Services",
	"Nonprofit & Community",
] as const;

/**
 * This type represents all of the possible categories for businesses.
 */
export type Category = (typeof categories)[number];

/**
 * This type represents the possible price ranges.
 */
export type PriceRange = "$" | "$$" | "$$$" | "$$$$";

/**
 * **Business model**
 *
 * This defines a business. Reviews and ratings are pulled from external sources,
 * not calculated by reviews on the site.
 *
 * TODO: add custom reviews and ratings.
 */
export const business = sqliteTable("businesses", {
	id: text().primaryKey().$defaultFn(crypto.randomUUID),
	name: text().notNull(),
	category: text({
		enum: categories as readonly [string, ...string[]],
	}).$type<Category>(),
	description: text(),
	address: text(),
	phone: text(),
	hours: text(),
	image: text(),
	website: text(),
	rating: real(),
	reviewCount: integer(),
	priceRange: text({ enum: ["$", "$$", "$$$", "$$$$"] }).$type<PriceRange>(),
	tags: text({ mode: "json" })
		.$type<string[]>()
		.$default(() => []),
	featured: integer({ mode: "boolean" }),
	latitude: real(),
	longitude: real(),
	createdAt: integer("created_at", { mode: "timestamp_ms" })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp_ms" })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.$onUpdate(() => /* @__PURE__ */ new Date())
		.notNull(),
});

/**
 * **Review model**
 *
 * This describes a review. It has foreign keys for user and business.
 */
export const review = sqliteTable("reviews", {
	id: text().primaryKey().$defaultFn(crypto.randomUUID),
	rating: integer().notNull(),
	text: text().notNull(),
	businessId: text("business_id").notNull(),
	userId: text("user_id").notNull(),
	createdAt: integer("created_at", { mode: "timestamp_ms" })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp_ms" })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.$onUpdate(() => /* @__PURE__ */ new Date())
		.notNull(),
});

/**
 * **Bookmark model**
 *
 * This acts as a join table between users and businesses for bookmarks.
 */
export const bookmark = sqliteTable("bookmarks", {
	userId: text().notNull(),
	businessId: text().notNull(),
});

/**
 * **Deal model**
 *
 * This represents a deal with a foreign key for business.
 */
export const deal = sqliteTable("deals", {
	id: text().primaryKey().$defaultFn(crypto.randomUUID),
	businessId: text().notNull(),
	title: text().notNull(),
	description: text(),
	discount: text().notNull(),
	code: text().notNull(),
	expiresAt: integer({ mode: "timestamp" }),
	claimed: integer(),
	maxClaims: integer("max_claims"),
	createdAt: integer("created_at", { mode: "timestamp_ms" })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp_ms" })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.$onUpdate(() => /* @__PURE__ */ new Date())
		.notNull(),
});

export const reviewsRelations = relations(review, ({ one }) => ({
	user: one(user, {
		fields: [review.userId],
		references: [user.id],
	}),
	business: one(business, {
		fields: [review.businessId],
		references: [business.id],
	}),
}));

export const businessRelations = relations(business, ({ many }) => ({
	reviews: many(review),
	deals: many(deal),
}));

export const bookmarksRelations = relations(bookmark, ({ one }) => ({
	user: one(user, {
		fields: [bookmark.userId],
		references: [user.id],
	}),
	business: one(business, {
		fields: [bookmark.businessId],
		references: [business.id],
	}),
}));

export const dealsRelations = relations(deal, ({ one }) => ({
	business: one(business, {
		fields: [deal.businessId],
		references: [business.id],
	}),
}));

export type Business = typeof business.$inferSelect;
export type Review = typeof review.$inferSelect;
export type Deal = typeof deal.$inferSelect;
