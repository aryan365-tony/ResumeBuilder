import type { Application } from "../types";
import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import {
	ArchiveIcon,
	ArrowRightIcon,
	DotsThreeVerticalIcon,
	PencilSimpleIcon,
	TrashIcon,
	TrayArrowUpIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { STAGES } from "@reactive-resume/schema/applications/data";
import { Button } from "@reactive-resume/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@reactive-resume/ui/components/dropdown-menu";
import { cn } from "@reactive-resume/utils/style";
import { useConfirm } from "@/hooks/use-confirm";
import { deleteApplication, updateApplication } from "@/libs/db-hooks";

type Props = {
	application: Application;
	onEdit: (application: Application) => void;
	// Whether the trigger should only appear on hover of the parent (cards). Rows keep it visible.
	showOnHover?: boolean;
	className?: string;
};

// Stop pointer/click from reaching the card (which would start a drag or open the detail panel).
// React portals bubble synthetic events through the React tree, so a menu-item click would
// otherwise reach the card's onClick even though the menu is portaled in the DOM.
const stop = (event: React.SyntheticEvent) => event.stopPropagation();

// Shared kebab menu for board cards and table rows: edit, move stage, archive, delete.
export function ApplicationActionsMenu({ application, onEdit, showOnHover, className }: Props) {
	const confirm = useConfirm();

	const handleUpdate = async (patch: Partial<Application>) => {
		try {
			await updateApplication(application.id, patch);
		} catch (_error) {
			toast.error(t`Something went wrong. Please try again.`);
		}
	};

	const handleDelete = async () => {
		const confirmed = await confirm(t`Delete this application?`, {
			description: t`"${application.role} · ${application.company}" and its full timeline will be permanently deleted. This can't be undone.`,
			confirmText: t`Delete`,
		});
		if (confirmed) {
			try {
				await deleteApplication(application.id);
				toast.success(t`Application deleted.`);
			} catch (_error) {
				toast.error(t`Couldn't delete the application.`);
			}
		}
	};

	return (
		<div className={cn("shrink-0", className)}>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							size="icon-sm"
							variant="ghost"
							aria-label={t`Application actions`}
							onClick={stop}
							onPointerDown={stop}
							className={cn(
								"size-6 text-muted-foreground",
								showOnHover &&
									"opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 data-[popup-open]:opacity-100",
							)}
						>
							<DotsThreeVerticalIcon />
						</Button>
					}
				/>
				<DropdownMenuContent align="end" className="w-44" onClick={stop}>
					<DropdownMenuItem onClick={() => onEdit(application)}>
						<PencilSimpleIcon />
						<Trans>Edit</Trans>
					</DropdownMenuItem>

					<DropdownMenuSub>
						<DropdownMenuSubTrigger>
							<ArrowRightIcon />
							<Trans>Move to</Trans>
						</DropdownMenuSubTrigger>
						<DropdownMenuSubContent>
							{STAGES.map((stage) => (
								<DropdownMenuItem
									key={stage.value}
									disabled={stage.value === application.status}
									onClick={() => void handleUpdate({ status: stage.value })}
								>
									<span className="size-2 rounded-sm" style={{ background: stage.color }} />
									{stage.label}
								</DropdownMenuItem>
							))}
						</DropdownMenuSubContent>
					</DropdownMenuSub>

					<DropdownMenuItem onClick={() => void handleUpdate({ archived: !application.archived })}>
						{application.archived ? <TrayArrowUpIcon /> : <ArchiveIcon />}
						{application.archived ? <Trans>Unarchive</Trans> : <Trans>Archive</Trans>}
					</DropdownMenuItem>

					<DropdownMenuSeparator />

					<DropdownMenuItem variant="destructive" onClick={() => void handleDelete()}>
						<TrashIcon />
						<Trans>Delete</Trans>
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
