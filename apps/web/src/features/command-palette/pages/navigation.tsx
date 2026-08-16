import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { BriefcaseIcon, GearIcon, HouseSimpleIcon, PlusIcon, ReadCvLogoIcon } from "@phosphor-icons/react";
import { CommandItem } from "@reactive-resume/ui/components/command";
import { useNavigate } from "@/lib/router";
import { useCommandPaletteStore } from "../store";
import { BaseCommandGroup } from "./base";

export function NavigationCommandGroup() {
	const navigate = useNavigate();
	const reset = useCommandPaletteStore((state) => state.reset);

	const onNavigate = async (path: string) => {
		await navigate({ to: path });
		reset();
	};

	return (
		<BaseCommandGroup heading={<Trans>Go to…</Trans>}>
			<CommandItem keywords={[t`Home`]} value="navigation.home" onSelect={() => onNavigate("/")}>
				<HouseSimpleIcon />
				<Trans>Home</Trans>
			</CommandItem>

			<CommandItem keywords={[t`Resumes`]} value="navigation.resumes" onSelect={() => onNavigate("/dashboard/resumes")}>
				<ReadCvLogoIcon />
				<Trans>Resumes</Trans>
			</CommandItem>

			<CommandItem
				keywords={[t`Applications`, t`Jobs`]}
				value="navigation.applications"
				onSelect={() => onNavigate("/dashboard/applications")}
			>
				<BriefcaseIcon />
				<Trans>Applications</Trans>
			</CommandItem>

			<CommandItem
				keywords={[t`New Application`, t`Add application`, t`Job`]}
				value="navigation.applications.new"
				onSelect={async () => {
					await navigate({ to: "/dashboard/applications", search: { create: true } });
					reset();
				}}
			>
				<PlusIcon />
				<Trans>New Application</Trans>
			</CommandItem>

			<CommandItem
				keywords={[t`Settings`, t`Preferences`]}
				value="navigation.settings"
				onSelect={() => onNavigate("/dashboard/settings/preferences")}
			>
				<GearIcon />
				<Trans>Preferences</Trans>
			</CommandItem>
		</BaseCommandGroup>
	);
}
