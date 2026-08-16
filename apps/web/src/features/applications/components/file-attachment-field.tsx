import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { FilePdfIcon, UploadSimpleIcon, XIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { toast } from "sonner";

export type FileAttachment = { url: string; name: string };

type Props = {
	// The uploaded file, or null when nothing is attached yet.
	value: FileAttachment | null;
	onChange: (value: FileAttachment | null) => void;
	// Copy for the empty-state button, e.g. "Attach a cover letter (PDF)".
	attachLabel: string;
	disabled?: boolean;
};

// PDF-only local upload to IndexedDB using Data URLs.
export function FileAttachmentField({ value, onChange, attachLabel, disabled }: Props) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [isPending, setIsPending] = useState(false);

	const onSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (!file) return;
		if (file.type !== "application/pdf") {
			toast.error(t`Please upload a PDF file.`);
			return;
		}

		setIsPending(true);
		const reader = new FileReader();
		reader.onload = () => {
			const dataUrl = reader.result as string;
			onChange({ url: dataUrl, name: file.name });
			if (inputRef.current) inputRef.current.value = "";
			setIsPending(false);
		};
		reader.onerror = () => {
			toast.error(t`Couldn't upload the file. Please try again.`);
			setIsPending(false);
		};
		reader.readAsDataURL(file);
	};

	const clear = () => {
		if (!value) return;
		onChange(null);
	};

	return (
		<>
			{value ? (
				<div className="flex items-center gap-3 rounded-lg border border-border p-2.5">
					<span className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
						<FilePdfIcon />
					</span>
					<a
						href={value.url}
						target="_blank"
						rel="noreferrer"
						className="min-w-0 flex-1 truncate text-sm hover:underline"
					>
						{value.name}
					</a>
					<button
						type="button"
						title={t`Remove file`}
						disabled={disabled}
						className="text-muted-foreground hover:text-destructive disabled:opacity-40"
						onClick={clear}
					>
						<XIcon />
					</button>
				</div>
			) : (
				<button
					type="button"
					disabled={disabled || isPending}
					onClick={() => inputRef.current?.click()}
					className="flex w-full items-center gap-2 rounded-lg border border-border border-dashed p-2.5 text-muted-foreground text-sm hover:bg-muted/50 disabled:opacity-60"
				>
					<UploadSimpleIcon />
					{isPending ? <Trans>Uploading…</Trans> : attachLabel}
				</button>
			)}
			<input ref={inputRef} type="file" accept="application/pdf" className="hidden" onChange={onSelect} />
		</>
	);
}
