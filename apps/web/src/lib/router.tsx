"use client";

import NextLink from "next/link";
import { useParams as useNextParams, useRouter as useNextRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";

export function Link({ to, search, children, className, ...props }: any) {
	let href = to || props.href || ".";

	if (search && typeof search === "object") {
		const q = new URLSearchParams();
		Object.entries(search).forEach(([k, v]) => q.set(k, String(v)));
		href = `${href}?${q.toString()}`;
	}

	return (
		<NextLink href={href} className={className} {...props}>
			{children}
		</NextLink>
	);
}

export function useNavigate() {
	const router = useNextRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();

	return useCallback(
		(options: { to?: string; search?: any; replace?: boolean }) => {
			let href = options.to || pathname;

			if (options.search) {
				let nextSearch = options.search;
				if (typeof options.search === "function") {
					const currentSearchObj = Object.fromEntries(searchParams.entries());
					nextSearch = options.search(currentSearchObj);
				}
				if (nextSearch && typeof nextSearch === "object") {
					const q = new URLSearchParams();
					Object.entries(nextSearch).forEach(([k, v]) => q.set(k, String(v)));
					href = `${href}?${q.toString()}`;
				}
			}

			if (options.replace) {
				router.replace(href);
			} else {
				router.push(href);
			}
		},
		[router, pathname, searchParams],
	);
}

export function useSearch() {
	const searchParams = useSearchParams();
	return Object.fromEntries(searchParams.entries());
}

export function useParams() {
	return useNextParams() || {};
}

export function useRouter() {
	const router = useNextRouter();
	return {
		invalidate: () => router.refresh(),
	};
}

export function useLoaderData() {
	return {
		sidebarState: true,
		resume: null,
		layout: [30, 70],
	};
}

export function useRouteContext() {
	return {
		theme: "system",
		locale: "en-US",
	};
}

export const Outlet = ({ children }: any) => children;

export function stripSearchParams() {
	return {};
}
