import { Deals } from "@/components/deals";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ q: string }>;
}) {
	const { q = "" } = await searchParams;

	return <Deals search={q} />;
}
