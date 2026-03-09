import { ArrowUp02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Field } from "./ui/field";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "./ui/input-group";

export const Home = () => {
	return (
		<div className="w-full">
			<h1
				style={{ fontFamily: "var(--font-geist-sans)" }}
				className="text-8xl my-16 py-2 margin-auto text-center font-bold bg-linear-to-t from-primary to-amber-700 bg-clip-text text-transparent"
			>
				Unchain yourself.
			</h1>
			<form className="w-3/4 m-auto" method="GET" action="/unchain">
				<Field className="text-xl w-full">
					<InputGroup className="py-6">
						<InputGroupInput
							placeholder="Find me a local alternative to..."
							name="q"
							className="text-xl! px-6"
						/>
						<InputGroupAddon align="inline-end">
							<InputGroupButton
								type="submit"
								variant="secondary"
								className="bg-primary px-2 py-4.5 cursor-pointer"
							>
								<HugeiconsIcon className="size-5" icon={ArrowUp02Icon} />
							</InputGroupButton>
						</InputGroupAddon>
					</InputGroup>
				</Field>
			</form>
		</div>
	);
};
