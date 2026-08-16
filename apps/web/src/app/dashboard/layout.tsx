"use client";

import { Trans } from "@lingui/react/macro";
import { BriefcaseIcon, FileTextIcon, GearIcon, ReadCvLogoIcon } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { BrandIcon } from "@reactive-resume/ui/components/brand-icon";
import { Button } from "@reactive-resume/ui/components/button";
import { Link } from "@/lib/router";

function TopNavigation() {
	const pathname = usePathname();

	const navItems = [
		{ name: <Trans>Resumes</Trans>, href: "/dashboard/resumes", icon: <ReadCvLogoIcon /> },
		{ name: <Trans>Applications</Trans>, href: "/dashboard/applications", icon: <BriefcaseIcon /> },
		{ name: <Trans>Master CV</Trans>, href: "/dashboard/master-cv", icon: <FileTextIcon /> },
		{ name: <Trans>Settings</Trans>, href: "/dashboard/settings", icon: <GearIcon /> },
	];

	return (
		<header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b bg-background px-4 lg:px-8">
			<div className="flex items-center gap-6">
				<Link to="/" className="flex items-center gap-2 font-bold">
					<BrandIcon className="size-6" />
					<span className="hidden sm:inline-block">Reactive Resume</span>
				</Link>

				<nav className="flex items-center gap-1">
					{navItems.map((item) => {
						const isActive = pathname.startsWith(item.href);
						return (
							<Button
								key={item.href}
								variant={isActive ? "secondary" : "ghost"}
								size="sm"
								className="gap-2 font-medium"
								nativeButton={false}
								render={
									<Link to={item.href}>
										{item.icon}
										<span className="hidden sm:inline-block">{item.name}</span>
									</Link>
								}
							/>
						);
					})}
				</nav>
			</div>
		</header>
	);
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
	return (
		<div className="flex min-h-screen flex-col bg-background">
			<a
				href="#main-content"
				className="sr-only rounded-md bg-popover px-4 py-2 text-sm ring-2 ring-ring focus:not-sr-only focus:absolute focus:inset-s-2 focus:top-2 focus:z-[100]"
			>
				<Trans>Skip to main content</Trans>
			</a>

			<TopNavigation />

			<main id="main-content" className="flex-1 p-4 lg:p-8">
				{children}
			</main>
		</div>
	);
}
