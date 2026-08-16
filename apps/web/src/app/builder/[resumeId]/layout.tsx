import type React from "react";
import { getMasterCV, getResume } from "@/lib/db/actions";
import { BuilderLayoutClient } from "./layout.client";

export default async function RouteComponent({
	children,
	params,
}: {
	children: React.ReactNode;
	params: Promise<{ resumeId: string }>;
}) {
	const { resumeId } = await params;

	let resume;
	if (resumeId === "master-cv") {
		resume = await getMasterCV();
	} else {
		resume = await getResume(resumeId);
	}

	const masterCV = await getMasterCV();

	if (!resume) {
		return <div>Resume not found.</div>;
	}

	return (
		<BuilderLayoutClient initialResume={resume} masterCV={masterCV}>
			{children}
		</BuilderLayoutClient>
	);
}
