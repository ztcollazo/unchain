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
import { Md5 } from "ts-md5";
import z from "zod";
import { validateTurnstile } from "@/lib/actions";
import { signUp } from "@/lib/auth-client";
import { Button } from "./ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "./ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "./ui/input-group";

const formSchema = z
	.object({
		name: z.string().nonempty({ error: "Name must not be empty" }),
		email: z.email().nonempty({ error: "Email must not be empty" }),
		password: z
			.string()
			.min(8, { error: "Password must be at least 8 characters long" })
			.max(128, { error: "Password length must not exceed 128 characters" })
			.refine((password) => /[A-Z]/.test(password), {
				message: "Password must contain at least one uppercase letter",
			})
			.refine((password) => /[a-z]/.test(password), {
				message: "Password must contain at least one lowercase letter",
			})
			.refine((password) => /[0-9]/.test(password), {
				message: "Password must contain at least one number",
			})
			.refine(
				(password) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
				{
					message: "Password must contain at least one special character",
				},
			),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		error: "Passwords must match",
		path: ["confirmPassword"],
	});

export const Signup = () => {
	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			name: "",
			email: "",
			password: "",
			confirmPassword: "",
		},
	});

	const ref = useRef<HTMLFormElement>(null);

	const onSubmit = async (form: z.infer<typeof formSchema>) => {
		const hash = Md5.hashStr(form.email);

		const token =
			new FormData(ref.current || undefined)
				.get("cf-turnstile-response")
				?.valueOf()
				.toString() ?? "";

		if (!token || !(await validateTurnstile(token))) {
			toast.error("Could not prove that your are a human.");
			return;
		}

		const res = await signUp.email({
			name: form.name,
			password: form.password,
			email: form.email,
			image: `https://gravatar.com/avatar/${hash}?d=identicon`,
			callbackURL: "/",
		});

		if (res.error) {
			toast.error(
				<div>
					<b>Error: Could not sign you up</b>
					<pre>
						<code>{res.error.message}</code>
					</pre>
				</div>,
			);
		} else {
			toast.success(`Welcome to Unchain, ${res.data?.user.name}`);
		}
	};

	return (
		<form ref={ref} onSubmit={form.handleSubmit(onSubmit)}>
			<Card className="w-3/4 m-auto">
				<CardHeader>
					<CardTitle>Sign Up</CardTitle>
					<CardDescription>
						Create your unchain account to access all of our features.
					</CardDescription>
				</CardHeader>
				<CardContent className="border-t pt-4">
					<FieldGroup>
						<Controller
							control={form.control}
							name="name"
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid}>
									<FieldLabel htmlFor={field.name}>Name</FieldLabel>
									<Input
										{...field}
										id={field.name}
										aria-invalid={fieldState.invalid}
										autoComplete="off"
										placeholder="John Doe"
									/>
									{fieldState.invalid && (
										<FieldError errors={[fieldState.error]} />
									)}
								</Field>
							)}
						/>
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
						<Controller
							control={form.control}
							name="confirmPassword"
							render={({ field, fieldState }) => (
								<PasswordInput
									title="Confirm password"
									field={field}
									fieldState={fieldState}
								/>
							)}
						/>
						<Turnstile
							siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
						/>
					</FieldGroup>
				</CardContent>
				<CardFooter className="border-t">
					<Button type="submit" className="w-full">
						Sign up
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
	field: ControllerRenderProps<{
		name: string;
		email: string;
		password: string;
		confirmPassword: string;
	}>;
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
