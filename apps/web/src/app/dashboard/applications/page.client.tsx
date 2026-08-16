"use client";

import type { Application } from "@/features/applications/types";
import type { applications as applicationsSchema } from "@/lib/db/schema";
import { msg, t } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";
import { Trans } from "@lingui/react/macro";
import {
	ArchiveIcon,
	BriefcaseIcon,
	ChartBarIcon,
	DownloadSimpleIcon,
	FunnelIcon,
	KanbanIcon,
	MagnifyingGlassIcon,
	PlusIcon,
	RowsIcon,
} from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@reactive-resume/ui/components/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@reactive-resume/ui/components/input-group";
import { Label } from "@reactive-resume/ui/components/label";
import { Popover, PopoverContent, PopoverTrigger } from "@reactive-resume/ui/components/popover";
import { Separator } from "@reactive-resume/ui/components/separator";
import { Tabs, TabsList, TabsTrigger } from "@reactive-resume/ui/components/tabs";
import { Combobox } from "@/components/ui/combobox";
import { ApplicationDetailSheet } from "@/features/applications/components/application-detail-sheet";
import { ApplicationFormSheet } from "@/features/applications/components/application-form-sheet";
import { ApplicationBoard } from "@/features/applications/components/board";
import { ImportApplicationsSheet } from "@/features/applications/components/import-applications-sheet";
import { ApplicationInsights } from "@/features/applications/components/insights-view";
import { ApplicationTable } from "@/features/applications/components/table-view";
import { Link, useNavigate, useSearch } from "@/lib/router";
import { DashboardHeader } from "../-components/header";

type DbApplication = typeof applicationsSchema.$inferSelect;

const SORT_OPTIONS = [
	{ value: "updated", label: msg`Last updated` },
	{ value: "applied", label: msg`Date applied` },
	{ value: "company", label: msg`Company A–Z` },
	{ value: "role", label: msg`Role A–Z` },
] as const;

type SortKey = (typeof SORT_OPTIONS)[number]["value"];

type Search = {
	search?: string;
	view?: "board" | "table" | "insights";
	tags?: string[];
	sort?: SortKey;
	archived?: boolean;
	create?: boolean;
	applicationId?: string;
};

export function ApplicationsClient({ applications, allTags }: { applications: DbApplication[]; allTags: string[] }) {
	const { i18n } = useLingui();
	const {
		search = "",
		view = "board",
		sort = "updated",
		archived = false,
		create = false,
		applicationId,
	} = useSearch();
	const tags = (useSearch().tags || []) as string[];
	const navigate = useNavigate();

	const [addOpen, setAddOpen] = useState(false);
	const [importOpen, setImportOpen] = useState(false);
	const [editing, setEditing] = useState<Application | null>(null);
	const [selected, setSelected] = useState<Application | null>(null);

	// Editing from the detail panel: close the panel, open the edit form on the same application.
	const startEdit = (application: Application) => {
		setSelected(null);
		setEditing(application);
	};

	useEffect(() => {
		if (!create) return;

		setAddOpen(true);
		void navigate({ replace: true, search: (prev: Search) => ({ ...prev, create: false }) });
	}, [create, navigate]);

	useEffect(() => {
		if (!applicationId || !applications) return;

		const match = applications.find((application) => application.id === applicationId);
		if (match) setSelected(match as unknown as Application);
		void navigate({ replace: true, search: (prev: Search) => ({ ...prev, applicationId: undefined }) });
	}, [applicationId, applications, navigate]);

	// Board & table hide archived; tag/search filters + sort are applied client-side.
	const filtered = useMemo(() => {
		const query = search.trim().toLowerCase();
		const rows = (applications ?? [])
			.filter((app) => archived || !app.archived)
			.filter((app) => tags.length === 0 || tags.every((tag) => app.tags.includes(tag)))
			.filter((app) => !query || app.company.toLowerCase().includes(query) || app.role.toLowerCase().includes(query));

		const compare: Record<SortKey, (a: DbApplication, b: DbApplication) => number> = {
			updated: (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
			applied: (a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime(),
			company: (a, b) => a.company.localeCompare(b.company),
			role: (a, b) => a.role.localeCompare(b.role),
		};
		return rows.sort(compare[sort as SortKey]);
	}, [applications, search, tags, sort, archived]);

	const archivedCount = (applications ?? []).filter((app) => app.archived).length;

	const isEmpty = (applications?.length ?? 0) === 0;

	const setSearch = (patch: Partial<Search>) => void navigate({ search: (prev: Search) => ({ ...prev, ...patch }) });

	return (
		<div className="flex h-[calc(100dvh-2rem)] flex-col gap-4">
			<DashboardHeader
				icon={BriefcaseIcon}
				title={t`Applications`}
				actions={
					!isEmpty ? (
						<>
							<Button size="sm" variant="outline" onClick={() => setImportOpen(true)}>
								<DownloadSimpleIcon />
								<Trans>Import CSV</Trans>
							</Button>
							<Button size="sm" onClick={() => setAddOpen(true)}>
								<PlusIcon />
								<Trans>Add application</Trans>
							</Button>
						</>
					) : undefined
				}
			/>

			<Separator />

			{isEmpty ? (
				<EmptyState onAdd={() => setAddOpen(true)} onImport={() => setImportOpen(true)} />
			) : (
				<>
					{/* One row: search grows, filters stay fixed, icon-only view switcher on the right. */}
					<div className="flex items-center gap-2">
						<InputGroup className="min-w-24 max-w-72 flex-1">
							<InputGroupAddon align="inline-start">
								<MagnifyingGlassIcon />
							</InputGroupAddon>
							<InputGroupInput
								value={search}
								placeholder={t`Search applications…`}
								onChange={(event) => setSearch({ search: event.target.value })}
							/>
						</InputGroup>

						{/* Desktop: filters inline. Mobile: collapsed into the Filters popover below. */}
						{(allTags?.length ?? 0) > 0 && (
							<Combobox
								multiple
								className="w-40 min-w-0 shrink max-sm:hidden"
								value={tags}
								placeholder={t`Filter by tags`}
								options={(allTags ?? []).map((tag) => ({ value: tag, label: tag }))}
								onValueChange={(value) => setSearch({ tags: value ?? [] })}
							/>
						)}

						{view !== "insights" && (
							<Combobox
								className="w-40 min-w-0 shrink max-sm:hidden"
								value={sort}
								placeholder={t`Sort by…`}
								options={SORT_OPTIONS.map((option) => ({ value: option.value, label: i18n._(option.label) }))}
								onValueChange={(value) => value && setSearch({ sort: value as SortKey })}
							/>
						)}

						{archivedCount > 0 && view !== "insights" && (
							<Button
								size="sm"
								variant={archived ? "secondary" : "outline"}
								className="shrink-0 max-sm:hidden"
								onClick={() => setSearch({ archived: !archived })}
							>
								<ArchiveIcon />
								<Trans>Archived</Trans> ({archivedCount})
							</Button>
						)}

						{/* Mobile-only: one button holds every filter so the row never overflows on a phone. */}
						{view !== "insights" && (
							<Popover>
								<PopoverTrigger
									render={
										<Button size="icon-sm" variant="outline" className="relative shrink-0 sm:hidden">
											<FunnelIcon />
											{(tags.length > 0 || archived) && (
												<span className="absolute end-1 top-1 size-1.5 rounded-full bg-primary" />
											)}
										</Button>
									}
								/>
								<PopoverContent align="end" className="w-64 p-3">
									{(allTags?.length ?? 0) > 0 && (
										<div className="space-y-1.5">
											<Label className="text-muted-foreground text-xs">
												<Trans>Filter by tags</Trans>
											</Label>
											<Combobox
												multiple
												className="w-full"
												value={tags}
												placeholder={t`Any tag`}
												options={(allTags ?? []).map((tag) => ({ value: tag, label: tag }))}
												onValueChange={(value) => setSearch({ tags: value ?? [] })}
											/>
										</div>
									)}
									<div className="space-y-1.5">
										<Label className="text-muted-foreground text-xs">
											<Trans>Sort by</Trans>
										</Label>
										<Combobox
											className="w-full"
											value={sort}
											options={SORT_OPTIONS.map((option) => ({ value: option.value, label: i18n._(option.label) }))}
											onValueChange={(value) => value && setSearch({ sort: value as SortKey })}
										/>
									</div>
									{archivedCount > 0 && (
										<Button
											size="sm"
											variant={archived ? "secondary" : "outline"}
											className="w-full"
											onClick={() => setSearch({ archived: !archived })}
										>
											<ArchiveIcon />
											<Trans>Archived</Trans> ({archivedCount})
										</Button>
									)}
								</PopoverContent>
							</Popover>
						)}

						<Tabs className="ms-auto shrink-0" value={view}>
							<TabsList>
								<TabsTrigger
									value="board"
									title={i18n._(msg`Board`)}
									nativeButton={false}
									render={<Link to="." search={(p: Search) => ({ ...p, view: "board" })} />}
								>
									<KanbanIcon />
									<span className="sr-only">{i18n._(msg`Board`)}</span>
								</TabsTrigger>
								<TabsTrigger
									value="table"
									title={i18n._(msg`Table`)}
									nativeButton={false}
									render={<Link to="." search={(p: Search) => ({ ...p, view: "table" })} />}
								>
									<RowsIcon />
									<span className="sr-only">{i18n._(msg`Table`)}</span>
								</TabsTrigger>
								<TabsTrigger
									value="insights"
									title={i18n._(msg`Insights`)}
									nativeButton={false}
									render={<Link to="." search={(p: Search) => ({ ...p, view: "insights" })} />}
								>
									<ChartBarIcon />
									<span className="sr-only">{i18n._(msg`Insights`)}</span>
								</TabsTrigger>
							</TabsList>
						</Tabs>
					</div>

					<div className="flex min-h-0 flex-1 flex-col">
						{view !== "insights" && filtered.length === 0 ? (
							<div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
								<p className="font-medium text-sm">
									<Trans>No applications match your filters.</Trans>
								</p>
								<Button
									size="sm"
									variant="outline"
									onClick={() => setSearch({ search: "", tags: [], archived: false })}
								>
									<Trans>Clear filters</Trans>
								</Button>
							</div>
						) : (
							<>
								{view === "board" && (
									<ApplicationBoard applications={filtered as any} onOpen={setSelected} onEdit={setEditing} />
								)}
								{view === "table" && (
									<ApplicationTable applications={filtered as any} onOpen={setSelected} onEdit={setEditing} />
								)}
								{view === "insights" && <ApplicationInsights applications={applications as any} />}
							</>
						)}
					</div>
				</>
			)}

			<ApplicationFormSheet open={addOpen} onOpenChange={setAddOpen} />
			<ApplicationFormSheet open={!!editing} application={editing} onOpenChange={(open) => !open && setEditing(null)} />
			<ImportApplicationsSheet open={importOpen} onOpenChange={setImportOpen} />
			<ApplicationDetailSheet
				application={selected}
				onOpenChange={(open) => !open && setSelected(null)}
				onEdit={startEdit}
			/>
		</div>
	);
}

function EmptyState({ onAdd, onImport }: { onAdd: () => void; onImport: () => void }) {
	return (
		<div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
			<div className="flex size-14 items-center justify-center rounded-2xl bg-muted">
				<BriefcaseIcon className="size-7 text-muted-foreground" />
			</div>
			<div className="max-w-md space-y-1.5">
				<h2 className="font-semibold text-lg">
					<Trans>Track your first application</Trans>
				</h2>
				<p className="text-muted-foreground text-sm">
					<Trans>
						Add a job you're applying to, link the resume you sent, and move it through your pipeline as things
						progress.
					</Trans>
				</p>
			</div>
			<div className="flex gap-2">
				<Button onClick={onAdd}>
					<PlusIcon />
					<Trans>Add application</Trans>
				</Button>
				<Button variant="outline" onClick={onImport}>
					<DownloadSimpleIcon />
					<Trans>Import from CSV</Trans>
				</Button>
			</div>
		</div>
	);
}
