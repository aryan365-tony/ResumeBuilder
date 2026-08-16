import { getSetting } from "@/lib/db/actions";
import { SettingsClient } from "./page.client";

export default async function SettingsPage() {
	const theme = await getSetting("theme", "system");
	const locale = await getSetting("locale", "en-US");

	return <SettingsClient initialTheme={theme} initialLocale={locale} />;
}
