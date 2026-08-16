"use client";

import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { DownloadSimpleIcon, GearIcon, UploadSimpleIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@reactive-resume/ui/components/button";
import { Label } from "@reactive-resume/ui/components/label";
import { Separator } from "@reactive-resume/ui/components/separator";
import { exportAllData, importData, setSetting } from "@/lib/db/actions";

type Props = {
	initialTheme: string;
	initialLocale: string;
};

export function SettingsClient({ initialTheme, initialLocale }: Props) {
	const [theme, setTheme] = useState(initialTheme);
	const [locale, setLocale] = useState(initialLocale);
	const [pending, setPending] = useState(false);

	const handleThemeChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
		const value = event.target.value;
		setTheme(value);
		await setSetting("theme", value);
		window.location.reload();
	};

	const handleLocaleChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
		const value = event.target.value;
		setLocale(value);
		await setSetting("locale", value);
		window.location.reload();
	};

	const handleExport = async () => {
		try {
			setPending(true);
			const data = await exportAllData();
			const blob = new Blob([data], { type: "application/json" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = `reactive-resume-backup-${new Date().toISOString().split("T")[0]}.json`;
			a.click();
			URL.revokeObjectURL(url);
			toast.success(t`Data exported successfully.`);
		} catch (_error) {
			toast.error(t`Failed to export data.`);
		} finally {
			setPending(false);
		}
	};

	const handleImport = () => {
		const input = document.createElement("input");
		input.type = "file";
		input.accept = ".json,application/json";
		input.onchange = async (e) => {
			const file = (e.target as HTMLInputElement).files?.[0];
			if (!file) return;

			try {
				setPending(true);
				const text = await file.text();
				await importData(text);
				toast.success(t`Data imported successfully. Reloading...`);
				setTimeout(() => window.location.reload(), 1500);
			} catch (_error) {
				toast.error(t`Failed to import data.`);
			} finally {
				setPending(false);
			}
		};
		input.click();
	};

	return (
		<div className="mx-auto flex max-w-3xl flex-col gap-8">
			<div>
				<h1 className="font-bold text-3xl tracking-tight">
					<Trans>Settings</Trans>
				</h1>
				<p className="mt-2 text-muted-foreground">
					<Trans>Manage your app preferences and data portability.</Trans>
				</p>
			</div>

			<Separator />

			{/* Preferences Card */}
			<div className="rounded-xl border bg-card text-card-foreground shadow">
				<div className="flex flex-col space-y-1.5 p-6">
					<h3 className="flex items-center gap-2 font-semibold leading-none tracking-tight">
						<GearIcon />
						<Trans>Preferences</Trans>
					</h3>
					<p className="text-muted-foreground text-sm">
						<Trans>Customize how Reactive Resume looks and feels.</Trans>
					</p>
				</div>
				<div className="grid gap-6 p-6 pt-0 sm:grid-cols-2">
					<div className="space-y-2">
						<Label>
							<Trans>Theme</Trans>
						</Label>
						<select
							value={theme}
							onChange={handleThemeChange}
							className="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
						>
							<option value="system">System</option>
							<option value="light">Light</option>
							<option value="dark">Dark</option>
						</select>
					</div>

					<div className="space-y-2">
						<Label>
							<Trans>Language</Trans>
						</Label>
						<select
							value={locale}
							onChange={handleLocaleChange}
							className="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
						>
							<option value="en-US">English (US)</option>
						</select>
					</div>
				</div>
			</div>

			{/* Data Portability Card */}
			<div className="rounded-xl border bg-card text-card-foreground shadow">
				<div className="flex flex-col space-y-1.5 p-6">
					<h3 className="flex items-center gap-2 font-semibold leading-none tracking-tight">
						<DownloadSimpleIcon />
						<Trans>Data Portability</Trans>
					</h3>
					<p className="text-muted-foreground text-sm">
						<Trans>Export your data as a backup or import an existing backup.</Trans>
					</p>
				</div>
				<div className="flex flex-col gap-4 p-6 pt-0 sm:flex-row">
					<Button variant="outline" className="w-full sm:w-auto" disabled={pending} onClick={handleExport}>
						<DownloadSimpleIcon className="me-2" />
						<Trans>Export all data</Trans>
					</Button>
					<Button variant="outline" className="w-full sm:w-auto" disabled={pending} onClick={handleImport}>
						<UploadSimpleIcon className="me-2" />
						<Trans>Import data</Trans>
					</Button>
				</div>
			</div>
		</div>
	);
}
