"use client";

import type React from "react";
import { useEffect, useRef } from "react";
import { useMediaQuery } from "usehooks-ts";
import {
	useBuilderResumeUpdateSubscription,
	useMasterCVStore,
	useResumeCleanup,
	useResumeStore,
} from "@/features/resume/builder/draft";
import { initializeStylesheetStore } from "@/features/resume/stylesheet/store";
import { DesktopBuilderShell } from "./-components/desktop-builder-shell";
import { MobileBuilderShell } from "./-components/mobile-builder-shell";

export function BuilderLayoutClient({
	initialResume,
	masterCV,
	children,
}: {
	initialResume: any;
	masterCV: any;
	children: React.ReactNode;
}) {
	const resumeId = initialResume.id;

	const initializeResumeStore = useResumeStore((state) => state.initialize);
	const mergeResumeMetadata = useResumeStore((state) => state.mergeResumeMetadata);
	const initializedResumeId = useResumeStore((state) => state.resumeId);

	const setMasterCV = useMasterCVStore((state) => state.setMasterCV);

	// Initialize the resume store synchronously on first render so children
	// (BuilderHeader, live preview, etc.) see a populated store on their very
	// first render and never hit the "Resume data is required" throw.
	//
	// This is safe because:
	//   1. Children haven't mounted yet, so no Zustand subscriber fires mid-render.
	//   2. The ref guard is idempotent — strict-mode double-invocation re-uses the
	//      same ref value (refs persist across both passes), so we don't double-init.
	//   3. useEffect would run AFTER children render, which is too late here.
	const storeInitialized = useRef(false);
	if (!storeInitialized.current || initializedResumeId !== resumeId) {
		initializeResumeStore(initialResume);
		setMasterCV(masterCV);
		storeInitialized.current = true;
	}

	useResumeCleanup();
	useBuilderResumeUpdateSubscription();

	// Stylesheet store can safely go in a useEffect since it isn't read
	// synchronously by any child on first render (it drives CSS, not layout/data).
	useEffect(() => {
		return initializeStylesheetStore({
			resumeId,
			initial: {
				stylesheet: {
					mode: "legacy",
					source: { languageVersion: 1, text: "@version 1;\n" },
					applied: { languageVersion: 1, text: "@version 1;\n" },
				},
				revision: 0,
				renderDataVersion: 0,
			},
			resumeData: initialResume.data,
		});
	}, [resumeId, initialResume.data]);

	// Keep resume metadata (name, slug, tags, lock state) in sync when props update.
	useEffect(() => {
		mergeResumeMetadata(initialResume);
	}, [
		mergeResumeMetadata,
		initialResume.id,
		initialResume.name,
		initialResume.slug,
		initialResume.tags,
		initialResume.isLocked,
		initialResume.isPublic,
		initialResume.hasPassword,
		initialResume.updatedAt,
		initialResume,
	]);

	// 0-frame null gate: wait for the synchronous state mutation to propagate
	// to Zustand's React hooks. This prevents the "Resume data is required" error
	// while avoiding any visible blank screen (React batches this synchronously).
	if (initializedResumeId !== resumeId) {
		return null;
	}

	return (
		<BuilderLayoutShell
			initialLayout={[
				[30, 70],
				[50, 50],
			]}
		>
			{children}
		</BuilderLayoutShell>
	);
}

function BuilderLayoutShell({ initialLayout, children }: { initialLayout: any; children: React.ReactNode }) {
	const isMobile = useMediaQuery("(max-width: 767px)", { initializeWithValue: false });

	if (isMobile) return <MobileBuilderShell>{children}</MobileBuilderShell>;
	return <DesktopBuilderShell initialLayout={initialLayout}>{children}</DesktopBuilderShell>;
}
