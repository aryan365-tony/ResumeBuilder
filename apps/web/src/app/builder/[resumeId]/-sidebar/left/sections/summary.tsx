"use client";

import { RichInput } from "@/components/input/rich-input";
import { useCurrentBuilderResumeSelector, useUpdateResumeData } from "@/features/resume/builder/draft";
import { SectionBase } from "../shared/section-base";
import { MasterCVImportButton } from "../shared/section-item";

export function SummarySectionBuilder() {
	const section = useCurrentBuilderResumeSelector((resume) => resume.data.summary);
	const updateResumeData = useUpdateResumeData();

	const onChange = (value: string) => {
		updateResumeData((draft) => {
			draft.summary.content = value;
		});
	};

	return (
		<SectionBase type="summary">
			<MasterCVImportButton type="summary" />
			<RichInput value={section.content} onChange={onChange} />
		</SectionBase>
	);
}
