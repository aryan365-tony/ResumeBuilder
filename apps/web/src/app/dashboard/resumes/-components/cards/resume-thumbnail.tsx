"use client";

import type { ResumeData } from "@reactive-resume/schema/resume/data";
import { FileTextIcon } from "@phosphor-icons/react";
import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Spinner } from "@reactive-resume/ui/components/spinner";
import { cn } from "@reactive-resume/utils/style";
import { createResumePdfBlob } from "@/features/resume/export/pdf-document";
import { createPdfFirstPageImageUrl } from "@/features/resume/preview/pdf-thumbnail";
import { getResumeThumbnailCacheKey } from "@/features/resume/preview/resume-thumbnail.shared";

type ResumeListItem = any;

type ThumbnailState = { status: "error" | "idle" | "loading" } | { status: "ready"; url: string };

type ResumeThumbnailProps = {
	isLocked: boolean;
	resume: ResumeListItem;
};

const throwIfAborted = (signal: AbortSignal) => {
	if (signal.aborted) throw new DOMException("Thumbnail generation aborted.", "AbortError");
};

/**
 * Module-level cache keyed by `resumeId:updatedAt.getTime()`.
 * The key already encodes both identity and version, so stale entries are
 * naturally unreachable (a different updatedAt → different key).
 * Blob URLs are stored here across navigations, eliminating repeated
 * @react-pdf/renderer + pdfjs-dist work for unchanged resumes.
 */
const thumbnailCache = new Map<string, string>();

const createResumeThumbnailUrl = async (data: ResumeData, signal: AbortSignal) => {
	const pdf = await createResumePdfBlob(data);
	throwIfAborted(signal);

	const url = await createPdfFirstPageImageUrl(pdf);

	if (signal.aborted) {
		URL.revokeObjectURL(url);
		throwIfAborted(signal);
	}

	return url;
};

function useResumeThumbnail(data: ResumeData | undefined, cacheKey: string | undefined): ThumbnailState {
	const [thumbnailData, setThumbnailData] = useState<string | null>(() => {
		// Initialize from cache synchronously — no loading state for already-generated thumbnails.
		if (cacheKey && thumbnailCache.has(cacheKey)) {
			return thumbnailCache.get(cacheKey)!;
		}
		return null;
	});
	const [thumbnailIsError, setThumbnailIsError] = useState(false);
	const lastCacheKey = useRef<string | undefined>(undefined);

	useEffect(() => {
		if (!data || !cacheKey) return;

		// Cache hit — already generated for this version of the resume.
		if (thumbnailCache.has(cacheKey)) {
			setThumbnailData(thumbnailCache.get(cacheKey)!);
			return;
		}

		// Cache miss — generate and store.
		const controller = new AbortController();
		lastCacheKey.current = cacheKey;

		createResumeThumbnailUrl(data, controller.signal)
			.then((url) => {
				thumbnailCache.set(cacheKey, url);
				setThumbnailData(url);
			})
			.catch((err) => {
				if (err.name !== "AbortError") {
					console.error("Failed to generate resume thumbnail", err);
					setThumbnailIsError(true);
				}
			});

		return () => {
			controller.abort();
		};
	}, [data, cacheKey]);

	// Only revoke URLs that are NOT in the cache (i.e. ones we created
	// temporarily but then replaced, e.g. on an aborted mid-generation).
	// Cached URLs are intentionally kept alive across mounts/unmounts.
	useEffect(() => {
		return () => {
			if (thumbnailData && !thumbnailCache.has(lastCacheKey.current ?? "")) {
				URL.revokeObjectURL(thumbnailData);
			}
		};
	}, [thumbnailData]);

	if (!data || !cacheKey) return { status: "idle" };
	if (thumbnailIsError) return { status: "error" };
	if (thumbnailData) return { status: "ready", url: thumbnailData };

	return { status: "loading" };
}

export function ResumeThumbnail({ isLocked, resume }: ResumeThumbnailProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const isInView = useInView(containerRef, { amount: 0.1, margin: "240px", once: true });
	const thumbnail = useResumeThumbnail(
		resume.data,
		isInView ? getResumeThumbnailCacheKey(resume.id, resume.updatedAt) : undefined,
	);
	const hasFailed = thumbnail.status === "error";

	return (
		<div
			ref={containerRef}
			className={cn("relative size-full overflow-hidden bg-muted/40 transition-all", isLocked && "blur-xs")}
		>
			{thumbnail.status === "ready" ? (
				<div
					aria-hidden
					className="absolute inset-0 bg-center bg-contain bg-white bg-no-repeat"
					style={{ backgroundImage: `url(${thumbnail.url})` }}
				/>
			) : hasFailed ? (
				<div className="absolute inset-0 flex items-center justify-center">
					<FileTextIcon weight="thin" className="size-12 opacity-40" />
				</div>
			) : (
				<div className="absolute inset-0 flex items-center justify-center">
					<Spinner className="size-8 text-muted-foreground" />
				</div>
			)}
		</div>
	);
}
