import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Providers } from "@/components/providers";
import { getLocaleMessages, resolveLocale } from "@/libs/locale";
import { isTheme } from "@/libs/theme";

import "@reactive-resume/ui/globals.css";

export const metadata: Metadata = {
	title: "Resume Manager",
	description: "A personal tool for managing resumes and tracking job applications",
	applicationName: "Resume Manager",
	appleWebApp: {
		capable: true,
		title: "Resume Manager",
		statusBarStyle: "black-translucent",
	},
	themeColor: "#09090B",
	icons: {
		icon: [
			{ url: "/favicon.ico", type: "image/x-icon", sizes: "128x128" },
			{ url: "/favicon.svg", type: "image/svg+xml", sizes: "256x256 any" },
		],
		apple: [{ url: "/apple-touch-icon-180x180.png", type: "image/png", sizes: "180x180 any" }],
	},
	manifest: "/manifest.webmanifest",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
	const cookieStore = await cookies();

	// Read theme server-side so Providers never needs to block on a client effect
	const rawTheme = cookieStore.get("theme")?.value ?? "dark";
	const initialTheme = isTheme(rawTheme) ? rawTheme : "dark";

	// Read locale server-side and pre-load messages so i18n is ready synchronously
	const rawLocale = cookieStore.get("locale")?.value ?? "en-US";
	const initialLocale = resolveLocale(rawLocale);
	const { messages: initialMessages } = await getLocaleMessages(initialLocale);

	// Inline script: sets the dark class BEFORE any CSS/JS loads to prevent
	// flash-of-wrong-theme without requiring the whole tree to be gated on mount.
	const themeScript = `(function(){try{var t=document.cookie.match(/(?:^|; )theme=([^;]*)/);var v=t&&decodeURIComponent(t[1]);if(v==="light"){document.documentElement.classList.remove("dark")}else{document.documentElement.classList.add("dark")}}catch(e){}})()`;

	return (
		<html lang={initialLocale} suppressHydrationWarning>
			<head>
				{/* Runs before any CSS to prevent flash-of-wrong-theme */}
				{/* eslint-disable-next-line react/no-danger */}
				<script dangerouslySetInnerHTML={{ __html: themeScript }} suppressHydrationWarning />
			</head>
			<body suppressHydrationWarning>
				<Providers initialTheme={initialTheme} initialLocale={initialLocale} initialMessages={initialMessages}>
					{children}
				</Providers>
			</body>
		</html>
	);
}
