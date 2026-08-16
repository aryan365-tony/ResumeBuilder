// @ts-nocheck
import { Trans } from "@lingui/react/macro";
import { m } from "motion/react";

export function ProfileSettingsPage() {
	return (
		<m.div
			initial={{ y: -20, opacity: 0 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.25, ease: "easeOut" }}
			className="grid max-w-xl gap-6 will-change-[transform,opacity]"
		>
			<div className="rounded-lg border border-border bg-card p-4 text-card-foreground">
				<p className="font-medium text-sm">
					<Trans>Single-User Mode</Trans>
				</p>
				<p className="mt-1 text-muted-foreground text-sm">
					<Trans>
						This is a personal deployment. Authentication has been disabled — you are always signed in as the owner.
					</Trans>
				</p>
			</div>
		</m.div>
	);
}
