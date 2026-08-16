import { getResumes } from "@/lib/db/actions";
import { ResumesClient } from "./page.client";

export default async function ResumesPage() {
	const resumes = await getResumes();

	// Collect unique tags from resumes
	const tagSet = new Set<string>();
	resumes.forEach((r) => {
		r.tags.forEach((t) => tagSet.add(t));
	});
	const allTags = Array.from(tagSet).sort();

	return <ResumesClient resumes={resumes} allTags={allTags} />;
}
