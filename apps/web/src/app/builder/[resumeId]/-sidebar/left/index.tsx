"use client";

import type { LeftSidebarSection } from "@/libs/resume/section";
import { plural, t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { LockSimpleIcon } from "@phosphor-icons/react";
import { Fragment, useCallback, useRef, useTransition } from "react";
import { toast } from "sonner";
import { match } from "ts-pattern";
import { Button } from "@reactive-resume/ui/components/button";
import { ScrollArea } from "@reactive-resume/ui/components/scroll-area";
import { Separator } from "@reactive-resume/ui/components/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@reactive-resume/ui/components/tooltip";
import { useCurrentResume, useIsResumeLocked, usePatchResume } from "@/features/resume/builder/draft";
import { updateResume } from "@/lib/db/actions";
import { getSectionIcon, getSectionTitle, leftSidebarSections } from "@/libs/resume/section";
import { BuilderSidebarEdge } from "../../-components/edge";
import { useBuilderSidebar } from "../../-store/sidebar";
import { BasicsSectionBuilder } from "./sections/basics";
import { CustomSectionBuilder } from "./sections/custom";
import { PictureSectionBuilder } from "./sections/picture";
import { SummarySectionBuilder } from "./sections/summary";
import { GenericSectionBuilder } from "./shared/generic-section";

const buildProjectSubtitle = (item: any) => {
	const url = item.website?.url?.replace(/(^\w+:|^)\/\//, "");
	return item.description ? `${item.description} ${url ? `(${url})` : ""}` : url;
};

function getSectionComponent(type: LeftSidebarSection) {
	return match(type)
		.with("picture", () => <PictureSectionBuilder />)
		.with("basics", () => <BasicsSectionBuilder />)
		.with("summary", () => <SummarySectionBuilder />)
		.with("custom", () => <CustomSectionBuilder />)
		.with("profiles", () => (
			<GenericSectionBuilder
				type="profiles"
				title={(item: any) => item.network}
				subtitle={(item: any) => item.username}
				addButtonText={<Trans>Add a new profile</Trans>}
			/>
		))
		.with("experience", () => (
			<GenericSectionBuilder
				type="experience"
				title={(item: any) => item.company}
				subtitle={(item: any) => item.position || plural(item.roles?.length || 0, { one: "# role", other: "# roles" })}
				addButtonText={<Trans>Add a new experience</Trans>}
			/>
		))
		.with("education", () => (
			<GenericSectionBuilder
				type="education"
				title={(item: any) => item.school}
				subtitle={(item: any) => item.degree}
				addButtonText={<Trans>Add a new education</Trans>}
			/>
		))
		.with("projects", () => (
			<GenericSectionBuilder
				type="projects"
				title={(item: any) => item.name}
				subtitle={buildProjectSubtitle as any}
				addButtonText={<Trans>Add a new project</Trans>}
			/>
		))
		.with("skills", () => (
			<GenericSectionBuilder
				type="skills"
				title={(item: any) => item.name}
				subtitle={(item: any) => item.proficiency}
				addButtonText={<Trans>Add a new skill</Trans>}
			/>
		))
		.with("languages", () => (
			<GenericSectionBuilder
				type="languages"
				title={(item: any) => item.language}
				subtitle={(item: any) => item.fluency}
				addButtonText={<Trans>Add a new language</Trans>}
			/>
		))
		.with("interests", () => (
			<GenericSectionBuilder
				type="interests"
				title={(item: any) => item.name}
				subtitle={(item: any) => item.keywords?.join(", ")}
				addButtonText={<Trans>Add a new interest</Trans>}
			/>
		))
		.with("awards", () => (
			<GenericSectionBuilder
				type="awards"
				title={(item: any) => item.title}
				subtitle={(item: any) => item.awarder}
				addButtonText={<Trans>Add a new award</Trans>}
			/>
		))
		.with("certifications", () => (
			<GenericSectionBuilder
				type="certifications"
				title={(item: any) => item.name}
				subtitle={(item: any) => item.issuer}
				addButtonText={<Trans>Add a new certification</Trans>}
			/>
		))
		.with("publications", () => (
			<GenericSectionBuilder
				type="publications"
				title={(item: any) => item.title}
				subtitle={(item: any) => item.publisher}
				addButtonText={<Trans>Add a new publication</Trans>}
			/>
		))
		.with("volunteer", () => (
			<GenericSectionBuilder
				type="volunteer"
				title={(item: any) => item.organization}
				subtitle={(item: any) => item.location}
				addButtonText={<Trans>Add a new volunteer experience</Trans>}
			/>
		))
		.with("references", () => (
			<GenericSectionBuilder
				type="references"
				title={(item: any) => item.name}
				subtitle={(item: any) => item.description}
				addButtonText={<Trans>Add a new reference</Trans>}
			/>
		))
		.exhaustive();
}

export function BuilderSidebarLeft() {
	const scrollAreaRef = useRef<HTMLDivElement | null>(null);
	const isLocked = useIsResumeLocked();

	return (
		<>
			<SidebarEdge />

			<ScrollArea ref={scrollAreaRef} className="@container h-[calc(100svh-3.5rem)] bg-background sm:ms-12">
				<div className="space-y-4 p-4">
					{isLocked && <LockBanner />}

					<fieldset disabled={isLocked} className="m-0 min-w-0 space-y-4 border-0 p-0">
						{leftSidebarSections.map((section) => (
							<Fragment key={section}>
								{getSectionComponent(section)}
								<Separator />
							</Fragment>
						))}
					</fieldset>
				</div>
			</ScrollArea>
		</>
	);
}

function LockBanner() {
	const resume = useCurrentResume();
	const patchResume = usePatchResume();
	const [isPending, startTransition] = useTransition();

	const handleUnlock = () => {
		startTransition(async () => {
			try {
				await updateResume(resume.id, { isLocked: false });
				patchResume((draft) => {
					draft.isLocked = false;
				});
			} catch (_error) {
				toast.error(t`Failed to unlock resume.`);
			}
		});
	};

	return (
		<div className="flex items-center gap-x-3 rounded-md border border-amber-500/30 bg-amber-500/10 p-3">
			<LockSimpleIcon className="size-5 shrink-0 text-amber-600 dark:text-amber-500" />
			<div className="min-w-0 flex-1">
				<p className="font-medium text-sm">
					<Trans>This resume is locked</Trans>
				</p>
				<p className="text-muted-foreground text-xs">
					<Trans>Editing is disabled until you unlock it.</Trans>
				</p>
			</div>
			<Button size="sm" variant="secondary" disabled={isPending} onClick={handleUnlock}>
				<Trans>Enable editing</Trans>
			</Button>
		</div>
	);
}

function SidebarEdge() {
	const { toggleSidebar } = useBuilderSidebar();

	const scrollToSection = useCallback(
		(section: LeftSidebarSection) => {
			toggleSidebar("left", true);
			// Section ids are globally unique; document.getElementById reliably resolves the scroll target
			// (querying through the ScrollArea ref did not — its ref does not expose the scroll container).
			document
				.getElementById(`sidebar-${section}`)
				?.scrollIntoView({ block: "start", inline: "nearest", behavior: "smooth" });
		},
		[toggleSidebar],
	);

	return (
		<BuilderSidebarEdge side="left">
			<div className="flex min-h-0 w-full flex-1 flex-col items-center gap-y-2 overflow-hidden">
				<div className="no-scrollbar min-h-0 w-full flex-1 overflow-y-auto overflow-x-hidden">
					<div className="flex min-h-full flex-col items-center justify-center gap-y-2">
						{leftSidebarSections.map((section) => (
							<Tooltip key={section}>
								<TooltipTrigger
									render={
										<Button
											size="icon"
											variant="ghost"
											aria-label={getSectionTitle(section)}
											onClick={() => scrollToSection(section)}
										>
											{getSectionIcon(section)}
										</Button>
									}
								/>
								<TooltipContent side="right" className="font-medium">
									{getSectionTitle(section)}
								</TooltipContent>
							</Tooltip>
						))}
					</div>
				</div>
			</div>
		</BuilderSidebarEdge>
	);
}
