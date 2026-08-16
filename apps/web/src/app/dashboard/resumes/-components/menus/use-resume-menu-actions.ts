import { t } from "@lingui/core/macro";
import { createId } from "@paralleldrive/cuid2";
import { useTransition } from "react";
import { toast } from "sonner";
import { defaultResumeData } from "@reactive-resume/schema/resume/default";
import { useDialogStore } from "@/dialogs/store";
import { useConfirm } from "@/hooks/use-confirm";
import { createResume, deleteResume, updateResume } from "@/lib/db/actions";

export const useResumeMenuActions = (resume: any) => {
	const dialogStore = useDialogStore();
	const confirm = useConfirm();
	const [isPending, startTransition] = useTransition();

	const handleUpdate = () => {
		dialogStore.openDialog("resume.update", { id: resume.id, name: resume.name, slug: resume.slug, tags: resume.tags });
	};

	const handleDuplicate = async () => {
		startTransition(async () => {
			try {
				await createResume({
					name: `${resume.name} (Copy)`,
					slug: `${resume.slug}-copy-${createId()}`,
					tags: resume.tags,
					data: resume.data || defaultResumeData,
				});
				toast.success(t`A copy of the resume has been created.`);
			} catch (_error) {
				toast.error(t`Failed to duplicate resume.`);
			}
		});
	};

	const handleToggleLock = async () => {
		startTransition(async () => {
			try {
				await updateResume(resume.id, { isLocked: !resume.isLocked });
				if (resume.isLocked) {
					toast.success(t`Resume has been unlocked and can now be edited.`);
				} else {
					toast.success(t`Resume has been locked and can no longer be edited.`);
				}
			} catch (_error) {
				toast.error(t`Failed to toggle resume lock.`);
			}
		});
	};

	const handleDelete = async () => {
		const result = await confirm(t`Are you sure?`, {
			description: t`This action cannot be undone. This will permanently delete the resume and all its data.`,
		});

		if (result) {
			startTransition(async () => {
				try {
					await deleteResume(resume.id);
					toast.success(t`Resume has been deleted.`);
				} catch (_error) {
					toast.error(t`Failed to delete resume.`);
				}
			});
		}
	};

	return {
		handleUpdate,
		handleDuplicate,
		handleToggleLock,
		handleDelete,
		isPending,
	};
};
