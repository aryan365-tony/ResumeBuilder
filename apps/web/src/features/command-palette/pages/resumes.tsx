import type { applications } from "@/lib/db/schema";
import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { BriefcaseIcon, PlusIcon, ReadCvLogoIcon } from "@phosphor-icons/react";
import { CommandItem, CommandShortcut } from "@reactive-resume/ui/components/command";
import { Kbd } from "@reactive-resume/ui/components/kbd";
import { useDialogStore } from "@/dialogs/store";
import { useNavigate } from "@/lib/router";
import { useApplications, useResumes } from "@/libs/db-hooks";
import { useCommandPaletteStore } from "../store";
import { BaseCommandGroup } from "./base";

type Application = typeof applications.$inferSelect;
type SearchPage = "resumes" | "applications";

const isSearchPage = (page: string | undefined): page is SearchPage => page === "resumes" || page === "applications";

const matchesSearch = (search: string, values: Array<string | null | undefined>) => {
	const query = search.trim().toLowerCase();
	return !query || values.some((value) => value?.toLowerCase().includes(query));
};

export function ResumesCommandGroup() {
	const navigate = useNavigate();
	const { openDialog } = useDialogStore();
	const { search, pushPage, reset, peekPage } = useCommandPaletteStore();
	const resumes = useResumes();
	const applications = useApplications();
	const page = peekPage();
	const searchPage = isSearchPage(page) ? page : undefined;

	const filteredResumes = (resumes ?? []).filter((resume) => matchesSearch(search, [resume.name, resume.slug]));
	const filteredApplications = (applications ?? []).filter((application) =>
		matchesSearch(search, [application.company, application.role]),
	);

	const onCreate = async () => {
		await navigate({ to: "/dashboard/resumes" });
		openDialog("resume.create", undefined);
		reset();
	};

	const onNavigate = async (path: string) => {
		await navigate({ to: path });
		reset();
	};

	const onCreateApplication = async () => {
		await navigate({ to: "/dashboard/applications", search: { create: true } });
		reset();
	};

	const onOpenApplication = async (application: Application) => {
		await navigate({
			to: "/dashboard/applications",
			search: { applicationId: application.id },
		});
		reset();
	};

	return (
		<>
			<BaseCommandGroup heading={<Trans>Search for…</Trans>}>
				<CommandItem keywords={[t`Resumes`]} value="search.resumes" onSelect={() => pushPage("resumes")}>
					<ReadCvLogoIcon />
					<Trans>Resumes</Trans>
				</CommandItem>

				<CommandItem keywords={[t`Applications`]} value="search.applications" onSelect={() => pushPage("applications")}>
					<BriefcaseIcon />
					<Trans>Applications</Trans>
				</CommandItem>
			</BaseCommandGroup>

			{searchPage === "resumes" ? (
				<BaseCommandGroup page={searchPage} heading={<Trans>Resumes</Trans>}>
					<CommandItem value="resumes.create" onSelect={onCreate}>
						<PlusIcon />
						<Trans>Create a new resume</Trans>
					</CommandItem>

					{filteredResumes.map((resume) => (
						<CommandItem
							key={resume.id}
							value={`resume.${resume.id}`}
							keywords={[resume.name, resume.slug]}
							onSelect={() => onNavigate(`/builder/${resume.id}`)}
						>
							<ReadCvLogoIcon />
							{resume.name}

							<CommandShortcut className="opacity-0 transition-opacity group-data-[selected=true]/command-item:opacity-100">
								<Trans comment="Command palette hint that pressing Enter opens the selected resume">
									Press <Kbd>Enter</Kbd> to open
								</Trans>
							</CommandShortcut>
						</CommandItem>
					))}
				</BaseCommandGroup>
			) : null}

			{searchPage === "applications" ? (
				<BaseCommandGroup page={searchPage} heading={<Trans>Applications</Trans>}>
					<CommandItem value="applications.create" onSelect={onCreateApplication}>
						<PlusIcon />
						<Trans>New Application</Trans>
					</CommandItem>

					{filteredApplications.map((application) => (
						<CommandItem
							key={application.id}
							value={`application.${application.id}`}
							keywords={[application.company, application.role]}
							onSelect={() => onOpenApplication(application)}
						>
							<BriefcaseIcon />
							<span className="min-w-0 truncate">{application.company}</span>
							<span className="truncate text-muted-foreground text-xs">{application.role}</span>
						</CommandItem>
					))}
				</BaseCommandGroup>
			) : null}
		</>
	);
}
