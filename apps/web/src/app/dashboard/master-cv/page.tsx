import { redirect } from "next/navigation";

// The redirect must happen inside a sync function or Next.js throws
// a 'MasterCVRedirect cannot have a negative time stamp' measure error
// when running in Turbopack dev mode.
export default function MasterCVRedirect() {
	redirect("/builder/master-cv");
}
