import { eq, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Business } from "@/components/business";
import { db } from "@/db";
import { bookmark, business } from "@/db/schema";
import { auth } from "@/lib/auth";

export default async function Page({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;

	const session = await auth.api.getSession({
		headers: await headers(),
	});

	const biz = await db.query.business.findFirst({
		where: eq(business.id, id),
		with: {
			reviews: {
				with: {
					user: true,
				},
			},
		},
	});

	const { bookmarked } = await db.get<{ bookmarked: boolean }>(
		sql`SELECT EXISTS (SELECT 1 FROM ${bookmark} WHERE ${bookmark.businessId} = ${id} AND ${bookmark.userId} = ${session?.user.id}) as bookmarked`,
	);

	if (!biz) return redirect("/");

	return (
		<Business
			business={biz}
			reviews={biz.reviews}
			userId={session?.user.id}
			bookmarked={bookmarked}
		/>
	);
}
