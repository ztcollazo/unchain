import { redirect } from "next/navigation";
import { Unchain } from "@/components/unchain";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ q: string }>;
}) {
	const { q } = await searchParams;

	if (!q) return redirect("/");

	return <Unchain query={q} />;
}
