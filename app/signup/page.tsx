import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Signup } from "@/components/signup";
import { auth } from "@/lib/auth";

export default async function Page() {
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	// Redirect home if logged in
	if (session) return redirect("/");

	return <Signup />;
}
