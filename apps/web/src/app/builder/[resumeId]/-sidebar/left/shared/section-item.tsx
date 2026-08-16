"use client";

import type {
	CustomSectionItem,
	CustomSectionType,
	SectionItem as SectionItemType,
	SectionType,
} from "@reactive-resume/schema/resume/data";
import type { ButtonProps } from "@reactive-resume/ui/components/button";
import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import {
	ArrowBendUpRightIcon,
	CopySimpleIcon,
	DotsSixVerticalIcon,
	DotsThreeVerticalIcon,
	DownloadSimpleIcon,
	EyeClosedIcon,
	EyeIcon,
	FileIcon,
	FolderPlusIcon,
	PencilSimpleLineIcon,
	PlusCircleIcon,
	PlusIcon,
	TrashSimpleIcon,
} from "@phosphor-icons/react";
import { Reorder, useDragControls } from "motion/react";
import { useMemo } from "react";
import { Button } from "@reactive-resume/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@reactive-resume/ui/components/dropdown-menu";
import { cn } from "@reactive-resume/utils/style";
import { useDialogStore } from "@/dialogs/store";
import { useCurrentResume, useMasterCVStore, useUpdateResumeData } from "@/features/resume/builder/draft";
import { useConfirm } from "@/hooks/use-confirm";
import {
	addItemToSection,
	createCustomSectionWithItem,
	createPageWithSection,
	getCompatibleMoveTargets,
	getSourceSectionTitle,
	removeItemFromSource,
} from "@/libs/resume/move-item";

// ============================================================================
// MoveItemSubmenu Component
// ============================================================================

type MoveItemSubmenuProps = {
	type: CustomSectionType;
	item: CustomSectionItem | SectionItemType;
	customSectionId?: string;
};

/**
 * Submenu component for moving items between sections/pages.
 * Displays compatible targets grouped by page with options to:
 * - Move to existing compatible section
 * - Create new section on existing page
 * - Create new page with new section
 */
function MoveItemSubmenu({ type, item, customSectionId }: MoveItemSubmenuProps) {
	const resume = useCurrentResume();
	const updateResumeData = useUpdateResumeData();

	/** Compute compatible move targets grouped by page */
	const moveTargets = useMemo(
		() => getCompatibleMoveTargets(resume.data, type, customSectionId),
		[resume, type, customSectionId],
	);

	/** Get the current section's title (used when creating new sections) */
	const currentSectionTitle = useMemo(
		() => getSourceSectionTitle(resume.data, type, customSectionId),
		[resume, type, customSectionId],
	);

	/** Handler: Move item to an existing section */
	const handleMoveToSection = (targetSectionId: string) => {
		updateResumeData((draft) => {
			const removedItem = removeItemFromSource(draft, item.id, type, customSectionId);
			if (!removedItem) return;
			addItemToSection(draft, removedItem, targetSectionId, type);
		});
	};

	/** Handler: Create a new custom section on an existing page and move the item there */
	const handleNewSectionOnPage = (pageIndex: number) => {
		updateResumeData((draft) => {
			const removedItem = removeItemFromSource(draft, item.id, type, customSectionId);
			if (!removedItem) return;
			createCustomSectionWithItem(draft, removedItem, type, currentSectionTitle, pageIndex);
		});
	};

	/** Handler: Create a new page with a new custom section and move the item there */
	const handleNewPage = () => {
		updateResumeData((draft) => {
			const removedItem = removeItemFromSource(draft, item.id, type, customSectionId);
			if (!removedItem) return;
			createPageWithSection(draft, removedItem, type, currentSectionTitle);
		});
	};

	return (
		<DropdownMenuSub>
			<DropdownMenuSubTrigger>
				<ArrowBendUpRightIcon />
				<Trans>Move to</Trans>
			</DropdownMenuSubTrigger>

			<DropdownMenuSubContent>
				{/* Render each page as a submenu */}
				{moveTargets.map(({ pageIndex, sections }) => (
					<DropdownMenuSub key={pageIndex}>
						<DropdownMenuSubTrigger>
							<FileIcon />
							<Trans>Page {pageIndex + 1}</Trans>
						</DropdownMenuSubTrigger>

						<DropdownMenuSubContent>
							{/* Existing compatible sections on this page */}
							{sections.map(({ sectionId, sectionTitle }) => (
								<DropdownMenuItem key={sectionId} onClick={() => handleMoveToSection(sectionId)}>
									{sectionTitle}
								</DropdownMenuItem>
							))}

							{/* Separator if there are existing sections */}
							{sections.length > 0 && <DropdownMenuSeparator />}

							{/* Option to create a new section on this page */}
							<DropdownMenuItem onClick={() => handleNewSectionOnPage(pageIndex)}>
								<FolderPlusIcon />
								<Trans>New Section</Trans>
							</DropdownMenuItem>
						</DropdownMenuSubContent>
					</DropdownMenuSub>
				))}

				<DropdownMenuSeparator />

				{/* Option to create a new page with a new section */}
				<DropdownMenuItem onClick={handleNewPage}>
					<PlusCircleIcon />
					<Trans>New Page</Trans>
				</DropdownMenuItem>
			</DropdownMenuSubContent>
		</DropdownMenuSub>
	);
}

// ============================================================================
// SectionItem Component
// ============================================================================

type Props<T extends CustomSectionItem | SectionItemType> = {
	type: CustomSectionType;
	item: T;
	title: string;
	subtitle?: string;
	customSectionId?: string;
};

export function SectionItem<T extends CustomSectionItem | SectionItemType>({
	type,
	item,
	title,
	subtitle,
	customSectionId,
}: Props<T>) {
	const confirm = useConfirm();
	const controls = useDragControls();
	const { openDialog } = useDialogStore();
	const updateResumeData = useUpdateResumeData();

	const onToggleVisibility = () => {
		updateResumeData((draft) => {
			if (customSectionId) {
				const section = draft.customSections.find((s) => s.id === customSectionId);
				if (!section) return;
				const index = section.items.findIndex((_item) => _item.id === item.id);
				if (index === -1) return;
				section.items[index].hidden = !section.items[index].hidden;
			} else {
				// Type assertion: when customSectionId is not provided, type is always a built-in SectionType
				const section = draft.sections[type as SectionType];
				if (!("items" in section)) return;
				const index = section.items.findIndex((_item) => _item.id === item.id);
				if (index === -1) return;
				section.items[index].hidden = !section.items[index].hidden;
			}
		});
	};

	const onUpdate = () => {
		// Type assertion needed because TypeScript can't narrow the union type through template literals
		openDialog(`resume.sections.${type}.update`, { item, customSectionId } as never);
	};

	const onDuplicate = () => {
		// Type assertion needed because TypeScript can't narrow the union type through template literals
		openDialog(`resume.sections.${type}.create`, { item, customSectionId } as never);
	};

	const onDelete = async () => {
		const confirmed = await confirm(t`Are you sure you want to delete this item?`, {
			confirmText: t({
				comment: "Destructive confirmation button label when deleting a section item in resume builder",
				message: "Delete",
			}),
			cancelText: t({
				comment: "Confirmation dialog button label to abort deleting a section item in resume builder",
				message: "Cancel",
			}),
		});

		if (!confirmed) return;

		updateResumeData((draft) => {
			if (customSectionId) {
				const section = draft.customSections.find((s) => s.id === customSectionId);
				if (!section) return;
				const index = section.items.findIndex((_item) => _item.id === item.id);
				if (index === -1) return;
				section.items.splice(index, 1);
			} else {
				// Type assertion: when customSectionId is not provided, type is always a built-in SectionType
				const section = draft.sections[type as SectionType];
				if (!("items" in section)) return;
				const index = section.items.findIndex((_item) => _item.id === item.id);
				if (index === -1) return;
				section.items.splice(index, 1);
			}
		});
	};

	return (
		<Reorder.Item
			key={item.id}
			value={item}
			dragListener={false}
			dragControls={controls}
			initial={{ opacity: 0, y: -8 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: -8 }}
			transition={{ duration: 0.16, ease: "easeOut" }}
			className="group relative flex h-18 select-none border-b will-change-[transform,opacity]"
		>
			<div
				className="flex cursor-ns-resize touch-none items-center px-1.5 opacity-40 transition-[background-color,opacity] hover:bg-secondary/40 group-hover:opacity-100"
				onPointerDown={(e) => {
					e.preventDefault();
					controls.start(e);
				}}
			>
				<DotsSixVerticalIcon />
			</div>

			<button
				type="button"
				onClick={onUpdate}
				className={cn(
					"flex flex-1 flex-col items-start justify-center space-y-0.5 ps-1.5 text-start opacity-100 transition-opacity hover:bg-secondary/40 focus:outline-none focus-visible:ring-1",
					item.hidden && "opacity-50",
				)}
			>
				<div className="line-clamp-1 font-medium">{title}</div>
				{subtitle && <div className="line-clamp-1 text-muted-foreground text-xs">{subtitle}</div>}
			</button>

			<div className="flex items-center pe-2">
				<button
					type="button"
					onClick={(e) => {
						e.stopPropagation();
						onToggleVisibility();
					}}
					className="flex cursor-pointer items-center p-1.5 opacity-40 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-1 group-hover:opacity-100"
					title={item.hidden ? t`Show` : t`Hide`}
				>
					{item.hidden ? <EyeClosedIcon /> : <EyeIcon />}
				</button>

				<DropdownMenu>
					<DropdownMenuTrigger
						aria-label={t`Options for ${title}`}
						className="flex cursor-context-menu items-center p-1.5 opacity-40 transition-[background-color,opacity] hover:bg-secondary/40 focus:outline-none focus-visible:ring-1 group-hover:opacity-100"
					>
						<DotsThreeVerticalIcon />
					</DropdownMenuTrigger>

					<DropdownMenuContent align="end">
						<DropdownMenuGroup>
							<DropdownMenuItem onClick={onToggleVisibility}>
								{item.hidden ? <EyeIcon /> : <EyeClosedIcon />}
								{item.hidden ? <Trans>Show</Trans> : <Trans>Hide</Trans>}
							</DropdownMenuItem>
						</DropdownMenuGroup>

						<DropdownMenuSeparator />

						<DropdownMenuGroup>
							<DropdownMenuItem onClick={onUpdate}>
								<PencilSimpleLineIcon />
								<Trans>Update</Trans>
							</DropdownMenuItem>

							<DropdownMenuItem onClick={onDuplicate}>
								<CopySimpleIcon />
								<Trans>Duplicate</Trans>
							</DropdownMenuItem>

							<MoveItemSubmenu type={type} item={item} customSectionId={customSectionId} />
						</DropdownMenuGroup>

						<DropdownMenuSeparator />

						<DropdownMenuGroup>
							<DropdownMenuItem variant="destructive" onClick={onDelete}>
								<TrashSimpleIcon />
								<Trans>Delete</Trans>
							</DropdownMenuItem>
						</DropdownMenuGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
		</Reorder.Item>
	);
}

export function MasterSectionItem<T extends CustomSectionItem | SectionItemType>({
	type,
	item,
	title,
	subtitle,
	customSectionId,
}: Props<T>) {
	const updateResumeData = useUpdateResumeData();

	const onAdd = () => {
		updateResumeData((draft) => {
			if (customSectionId) {
				const section = draft.customSections.find((s) => s.id === customSectionId);
				if (!section) return;
				section.items.push(item as any);
			} else {
				const section = draft.sections[type as SectionType];
				if (!("items" in section)) return;
				section.items.push(item as any);
			}
		});
	};

	return (
		<div className="group relative flex h-18 select-none items-center border-b opacity-70 transition-[opacity,background-color] hover:bg-secondary/40 hover:opacity-100">
			<div className="flex flex-1 flex-col items-start justify-center space-y-0.5 ps-4 text-start">
				<div className="line-clamp-1 font-medium">{title}</div>
				{subtitle && <div className="line-clamp-1 text-muted-foreground text-xs">{subtitle}</div>}
			</div>

			<Button variant="ghost" size="icon" onClick={onAdd} title={t`Add from Master CV`} className="me-2 text-primary">
				<PlusIcon />
			</Button>
		</div>
	);
}

type AddButtonProps = Omit<ButtonProps, "type"> & {
	type: CustomSectionType | "custom";
	customSectionId?: string;
};

export function SectionAddItemButton({ type, customSectionId, className, children, ...props }: AddButtonProps) {
	const { openDialog } = useDialogStore();

	const handleAdd = () => {
		if (type === "custom") {
			openDialog("resume.sections.custom.create", undefined);
		} else {
			openDialog(`resume.sections.${type}.create`, customSectionId ? { customSectionId } : undefined);
		}
	};

	return (
		<Button
			variant="ghost"
			onClick={handleAdd}
			className={cn("h-12 w-full justify-start rounded-t-none", className)}
			{...props}
		>
			<PlusIcon />
			{children}
		</Button>
	);
}

export function MasterCVAvailableItems<T extends CustomSectionItem | SectionItemType>({
	type,
	customSectionId,
	currentItems,
	title,
	subtitle,
}: {
	type: CustomSectionType;
	customSectionId?: string;
	currentItems: T[];
	title: (item: T) => string;
	subtitle?: (item: T) => string | undefined;
}) {
	const masterCV = useMasterCVStore((state) => state.masterCV);

	const availableItems = useMemo(() => {
		if (!masterCV) return [];
		const masterItems = customSectionId
			? masterCV.data.customSections.find((s) => s.id === customSectionId)?.items
			: masterCV.data.sections[type as SectionType]?.items;

		if (!masterItems) return [];
		const currentIds = new Set(currentItems.map((i) => i.id));
		return masterItems.filter((i) => !i.hidden && !currentIds.has(i.id)) as T[];
	}, [masterCV, type, customSectionId, currentItems]);

	if (availableItems.length === 0) return null;

	return (
		<div className="flex flex-col border-t bg-secondary/20">
			<div className="px-4 py-2 font-bold text-[10px] text-muted-foreground uppercase tracking-wider">
				<Trans>Available from Master CV</Trans>
			</div>
			{availableItems.map((item) => (
				<MasterSectionItem
					key={item.id}
					type={type}
					item={item}
					customSectionId={customSectionId}
					title={title(item)}
					subtitle={subtitle ? subtitle(item) : undefined}
				/>
			))}
		</div>
	);
}

export function MasterCVImportButton({ type }: { type: "basics" | "summary" }) {
	const masterCV = useMasterCVStore((state) => state.masterCV);
	const updateResumeData = useUpdateResumeData();

	if (!masterCV) return null;

	const handleImport = () => {
		updateResumeData((draft) => {
			if (type === "basics") {
				draft.basics = JSON.parse(JSON.stringify(masterCV.data.basics));
			} else if (type === "summary") {
				draft.summary = JSON.parse(JSON.stringify(masterCV.data.summary));
			}
		});
	};

	return (
		<Button variant="outline" size="sm" onClick={handleImport} className="mb-4 w-full border-dashed bg-secondary/10">
			<DownloadSimpleIcon className="me-2" />
			<Trans>Import from Master CV</Trans>
		</Button>
	);
}
