import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Login } from "@/components/login";
import { auth } from "@/lib/auth";

export default async function Page() {
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	// Redirect home if logged in
	if (session) return redirect("/");

	return <Login />;
}
