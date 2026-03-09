"use client";

import {
	Bookmark,
	LogOut,
	MapPin,
	Menu,
	Search,
	Tag,
	X,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { User } from "better-auth";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
	Popover,
	PopoverContent,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "./ui/popover";

const navItems = [
	{ href: "/explore", label: "Explore", icon: Search },
	{ href: "/deals", label: "Deals", icon: Tag },
	{ href: "/bookmarks", label: "Bookmarks", icon: Bookmark },
];

export function SiteHeader({ user }: { user?: User | null }) {
	const pathname = usePathname();
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	return (
		<header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur-md supports-backdrop-filter:bg-card/80">
			<div className="mx-auto max-w-7xl flex h-16 items-center justify-between px-4 lg:px-8">
				<Link href="/" className="flex items-center gap-2 shrink-0">
					<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
						<HugeiconsIcon
							icon={MapPin}
							size={16}
							className="text-primary-foreground"
						/>
					</div>
					<span
						style={{ fontFamily: "var(--font-geist-mono)" }}
						className="text-xl font-extrabold text-foreground tracking-wide"
					>
						unchain
					</span>
				</Link>

				<nav className="hidden md:flex items-center gap-1">
					{user ? (
						navItems.map((item) => {
							const isActive =
								pathname === item.href ||
								(item.href !== "/" && pathname.startsWith(item.href));
							return (
								<Link key={item.href} href={item.href}>
									<Button
										variant={isActive ? "secondary" : "ghost"}
										size="sm"
										className={cn(
											"gap-2 font-medium",
											isActive && "text-primary",
										)}
									>
										<HugeiconsIcon icon={item.icon} size={16} />
										{item.label}
									</Button>
								</Link>
							);
						})
					) : (
						<>
							<Link href="/login">
								<Button
									size="sm"
									className={cn(
										"font-medium",
										pathname === "/signup" && "text-primary",
									)}
									variant={pathname === "/login" ? "secondary" : "ghost"}
								>
									Log in
								</Button>
							</Link>
							<Link href="/signup">
								<Button
									size="sm"
									className={cn(
										"font-medium",
										pathname === "/signup" && "text-primary",
									)}
									variant={pathname === "/signup" ? "secondary" : "default"}
								>
									Sign up
								</Button>
							</Link>
						</>
					)}
					{user && (
						<Popover>
							<PopoverTrigger>
								<Avatar className="cursor-pointer outline-2 outline-transparent hover:outline-accent/50">
									<AvatarImage src={user.image ?? ""} />
									<AvatarFallback>
										{user.name
											.split(" ")
											.map((s) => s[0])
											.join("")}
									</AvatarFallback>
								</Avatar>
							</PopoverTrigger>
							<PopoverContent className="flex flex-col gap-2">
								<PopoverHeader className="border-b">
									<PopoverTitle className="text-md text-center mb-2">
										{user.name}
									</PopoverTitle>
								</PopoverHeader>
								<Button
									variant="ghost"
									onClick={async () => {
										await signOut();
										window.location.reload();
									}}
								>
									<HugeiconsIcon icon={LogOut} />
									Log out
								</Button>
							</PopoverContent>
						</Popover>
					)}
				</nav>

				<Button
					variant="ghost"
					size="icon"
					className="md:hidden"
					onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
					aria-label="Toggle menu"
				>
					{mobileMenuOpen ? (
						<HugeiconsIcon icon={X} size={20} />
					) : (
						<HugeiconsIcon icon={Menu} size={20} />
					)}
				</Button>
			</div>

			{mobileMenuOpen && (
				<div className="md:hidden border-t border-border bg-card">
					<nav className="flex flex-col p-4 gap-1">
						{navItems.map((item) => {
							const isActive =
								pathname === item.href ||
								(item.href !== "/" && pathname.startsWith(item.href));
							return (
								<Link
									key={item.href}
									href={item.href}
									onClick={() => setMobileMenuOpen(false)}
								>
									<Button
										variant={isActive ? "secondary" : "ghost"}
										className={cn(
											"w-full justify-start gap-3 font-medium",
											isActive && "text-primary",
										)}
									>
										<HugeiconsIcon icon={item.icon} size={18} />
										{item.label}
									</Button>
								</Link>
							);
						})}
					</nav>
				</div>
			)}
		</header>
	);
}
