import { headers } from "next/headers";
import { Explore } from "@/components/explore";
import { db } from "@/db";
import { auth } from "@/lib/auth";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ q: string }>;
}) {
	const { q = "" } = await searchParams;

	const session = await auth.api.getSession({
		headers: await headers(),
	});

	const bookmarks = session?.user.id
		? (
				await db.query.bookmark.findMany({
					where: (bookmark, { eq }) => eq(bookmark.userId, session?.user.id),
				})
			).map((b) => b.businessId)
		: [];

	return <Explore search={q} bookmarks={bookmarks} userId={session?.user.id} />;
}
