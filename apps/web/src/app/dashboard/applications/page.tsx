import { getApplications } from "@/lib/db/actions";
import { ApplicationsClient } from "./page.client";

export default async function ApplicationsPage() {
	const applications = await getApplications();

	// Collect unique tags from applications
	const tagSet = new Set<string>();
	applications.forEach((a) => {
		a.tags.forEach((t) => tagSet.add(t));
	});
	const allTags = Array.from(tagSet).sort();

	return <ApplicationsClient applications={applications} allTags={allTags} />;
}
