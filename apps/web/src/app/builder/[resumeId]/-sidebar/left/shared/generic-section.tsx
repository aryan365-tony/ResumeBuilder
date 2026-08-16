"use client";

import type { SectionType } from "@reactive-resume/schema/resume/data";
import type { ReactNode } from "react";
import { AnimatePresence, Reorder } from "motion/react";
import { cn } from "@reactive-resume/utils/style";
import { useCurrentBuilderResumeSelector, useUpdateResumeData } from "@/features/resume/builder/draft";
import { SectionBase } from "./section-base";
import { MasterCVAvailableItems, SectionAddItemButton, SectionItem } from "./section-item";

type Props<T> = {
	type: SectionType;
	title: (item: T) => string;
	subtitle?: (item: T) => string | undefined;
	addButtonText: ReactNode;
};

export function GenericSectionBuilder<T extends { id: string }>({ type, title, subtitle, addButtonText }: Props<T>) {
	const section = useCurrentBuilderResumeSelector((resume) => {
		const sec = resume.data.sections[type];
		if ("items" in sec) return sec;
		return null;
	});
	const updateResumeData = useUpdateResumeData();

	if (!section) return null;

	const handleReorder = (items: T[]) => {
		updateResumeData((draft) => {
			const sec = draft.sections[type];
			if ("items" in sec) {
				sec.items = items as any;
			}
		});
	};

	return (
		<SectionBase type={type} className={cn("rounded-md border", section.items.length === 0 && "border-dashed")}>
			<Reorder.Group axis="y" values={section.items as any[]} onReorder={handleReorder as any}>
				<AnimatePresence initial={false} mode="popLayout">
					{section.items.map((item: any) => {
						return (
							<SectionItem
								key={item.id}
								type={type as any}
								item={item}
								title={title(item)}
								subtitle={subtitle?.(item)}
							/>
						);
					})}
				</AnimatePresence>
			</Reorder.Group>
			<MasterCVAvailableItems
				type={type as any}
				currentItems={section.items as any[]}
				title={title as any}
				subtitle={subtitle as any}
			/>

			<SectionAddItemButton type={type as any}>{addButtonText}</SectionAddItemButton>
		</SectionBase>
	);
}
