"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Turnstile } from "@marsidev/react-turnstile";
import { useRef, useState } from "react";
import {
	Controller,
	type ControllerFieldState,
	type ControllerRenderProps,
	useForm,
} from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import { validateTurnstile } from "@/lib/actions";
import { signIn } from "@/lib/auth-client";
import { Button } from "./ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Field, FieldError, FieldGroup, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "./ui/input-group";

const formSchema = z.object({
	email: z.email().nonempty({ error: "Email must not be empty" }),
	password: z.string().nonempty({ error: "Password must not be empty" }),
	rememberMe: z.boolean(),
});

export const Login = () => {
	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			email: "",
			password: "",
			rememberMe: false,
		},
	});

	const ref = useRef<HTMLFormElement>(null);

	const onSubmit = async (form: z.infer<typeof formSchema>) => {
		const token =
			new FormData(ref.current || undefined)
				.get("cf-turnstile-response")
				?.valueOf()
				.toString() ?? "";

		if (!token || !(await validateTurnstile(token))) {
			toast.error("Could not prove that your are a human.");
			return;
		}

		const res = await signIn.email({
			password: form.password,
			email: form.email,
			callbackURL: "/",
			rememberMe: form.rememberMe,
		});

		if (res.error) {
			toast.error(
				<div>
					<b>Error: Could not log you in</b>
					<pre>
						<code>{res.error.message}</code>
					</pre>
				</div>,
			);
		} else {
			toast.success(`Welcome back to Unchain, ${res.data?.user.name}`);
		}
	};

	return (
		<form ref={ref} onSubmit={form.handleSubmit(onSubmit)}>
			<Card className="w-3/4 m-auto">
				<CardHeader>
					<CardTitle>Log in</CardTitle>
					<CardDescription>
						Log in to access your account and all of our features.
					</CardDescription>
				</CardHeader>
				<CardContent className="border-t pt-4">
					<FieldGroup>
						<Controller
							control={form.control}
							name="email"
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid}>
									<FieldLabel htmlFor={field.name}>Email</FieldLabel>
									<Input
										{...field}
										id={field.name}
										aria-invalid={fieldState.invalid}
										autoComplete="off"
										placeholder="jdoe@example.com"
									/>
									{fieldState.invalid && (
										<FieldError errors={[fieldState.error]} />
									)}
								</Field>
							)}
						/>
						<Controller
							control={form.control}
							name="password"
							render={({ field, fieldState }) => (
								<PasswordInput
									title="Password"
									field={field}
									fieldState={fieldState}
								/>
							)}
						/>
						<Turnstile
							siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
						/>
						<Controller
							control={form.control}
							name="rememberMe"
							render={({ field, fieldState }) => (
								<Field
									orientation="horizontal"
									data-invalid={fieldState.invalid}
								>
									<Checkbox
										aria-invalid={fieldState.invalid}
										id={field.name}
										onCheckedChange={field.onChange}
										onBlur={field.onBlur}
										disabled={field.disabled}
										checked={field.value}
									/>
									<FieldLabel htmlFor={field.name}>Remember me</FieldLabel>
									{fieldState.invalid && (
										<FieldError errors={[fieldState.error]} />
									)}
								</Field>
							)}
						/>
					</FieldGroup>
				</CardContent>
				<CardFooter className="border-t">
					<Button type="submit" className="w-full">
						Log in
					</Button>
				</CardFooter>
			</Card>
		</form>
	);
};

const PasswordInput = ({
	field,
	fieldState,
	title,
}: {
	field: ControllerRenderProps<
		{
			email: string;
			password: string;
			rememberMe: boolean;
		},
		"password"
	>;
	fieldState: ControllerFieldState;
	title: string;
}) => {
	const [visible, setVisible] = useState(false);

	return (
		<Field data-invalid={fieldState.invalid}>
			<FieldLabel htmlFor={field.name}>{title}</FieldLabel>
			<InputGroup>
				<InputGroupInput
					{...field}
					type={visible ? "text" : "password"}
					id={field.name}
					aria-invalid={fieldState.invalid}
					autoComplete="off"
				/>
				<InputGroupAddon align="inline-end">
					<InputGroupButton onClick={() => setVisible(!visible)}>
						<HugeiconsIcon icon={visible ? EyeOff : Eye} />
					</InputGroupButton>
				</InputGroupAddon>
			</InputGroup>
			{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
		</Field>
	);
};
