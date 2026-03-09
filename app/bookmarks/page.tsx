import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Bookmarks } from "@/components/bookmarks";
import { db } from "@/db";
import { auth } from "@/lib/auth";

export default async function Page() {
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	// Validate authentication state
	if (!session) return redirect("/login");

	// Query bookmarks
	const bookmarks = await db.query.bookmark.findMany({
		where: (bookmark, { eq }) => eq(bookmark.userId, session.user.id),
		with: {
			business: true,
		},
	});

	return (
		<Bookmarks
			bookmarks={bookmarks.map((b) => b.business)}
			userId={session.user.id}
		/>
	);
}
