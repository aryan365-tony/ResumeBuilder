"use server";

import type { ResumeData } from "@reactive-resume/schema/resume/data";
import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { defaultResumeData } from "@reactive-resume/schema/resume/default";
import { db } from "./index";
import { applications, masterCV, resumes, settings } from "./schema";

// -----------------------------------------------------------------------------
// Resumes
// -----------------------------------------------------------------------------

export async function getResumes() {
	return db.query.resumes.findMany({
		orderBy: [desc(resumes.updatedAt)],
	});
}

export async function getResume(id: string) {
	const res = await db.query.resumes.findFirst({
		where: eq(resumes.id, id),
	});
	return res;
}

export async function createResume(data: { name: string; slug: string; tags: string[]; data: ResumeData }) {
	const [newResume] = await db.insert(resumes).values(data).returning();
	revalidatePath("/dashboard/resumes");
	return newResume;
}

export async function updateResume(id: string, data: Partial<typeof resumes.$inferInsert>) {
	await db
		.update(resumes)
		.set({ ...data, updatedAt: new Date() })
		.where(eq(resumes.id, id));
	revalidatePath("/dashboard/resumes");
	revalidatePath(`/builder/${id}`);
}

export async function deleteResume(id: string) {
	await db.delete(resumes).where(eq(resumes.id, id));
	revalidatePath("/dashboard/resumes");
}

// -----------------------------------------------------------------------------
// Applications
// -----------------------------------------------------------------------------

export async function getApplications() {
	return db.query.applications.findMany({
		orderBy: [desc(applications.updatedAt)],
	});
}

export async function getApplication(id: string) {
	return db.query.applications.findFirst({
		where: eq(applications.id, id),
	});
}

export async function createApplication(
	data: Omit<typeof applications.$inferInsert, "id" | "createdAt" | "updatedAt">,
) {
	const [newApp] = await db.insert(applications).values(data).returning();
	revalidatePath("/dashboard/applications");
	return newApp;
}

export async function updateApplication(id: string, data: Partial<typeof applications.$inferInsert>) {
	await db
		.update(applications)
		.set({ ...data, updatedAt: new Date() })
		.where(eq(applications.id, id));
	revalidatePath("/dashboard/applications");
}

export async function deleteApplication(id: string) {
	await db.delete(applications).where(eq(applications.id, id));
	revalidatePath("/dashboard/applications");
}

// -----------------------------------------------------------------------------
// Master CV
// -----------------------------------------------------------------------------

export async function getMasterCV() {
	let record = await db.query.masterCV.findFirst({
		where: eq(masterCV.id, "master-cv"),
	});
	if (!record) {
		const [newRecord] = await db
			.insert(masterCV)
			.values({
				id: "master-cv",
				data: defaultResumeData,
			})
			.returning();
		record = newRecord;
	}
	return record;
}

export async function updateMasterCV(data: Partial<typeof masterCV.$inferInsert>) {
	await db
		.update(masterCV)
		.set({ ...data, updatedAt: new Date() })
		.where(eq(masterCV.id, "master-cv"));
	revalidatePath("/dashboard/master-cv");
}

// -----------------------------------------------------------------------------
// Settings
// -----------------------------------------------------------------------------

export async function getSetting(key: string, fallback = "") {
	const res = await db.query.settings.findFirst({
		where: eq(settings.key, key),
	});
	return res?.value ?? fallback;
}

export async function setSetting(key: string, value: string) {
	await db.insert(settings).values({ key, value }).onConflictDoUpdate({
		target: settings.key,
		set: { value },
	});
}

// -----------------------------------------------------------------------------
// Data Portability
// -----------------------------------------------------------------------------

export async function exportAllData() {
	const allResumes = await db.query.resumes.findMany();
	const allApplications = await db.query.applications.findMany();
	const mCV = await getMasterCV();
	const allSettings = await db.query.settings.findMany();

	return JSON.stringify({
		resumes: allResumes,
		applications: allApplications,
		masterCV: mCV,
		settings: allSettings,
	});
}

export async function importData(jsonData: string) {
	try {
		const data = JSON.parse(jsonData);

		// Run all writes inside a single transaction so a mid-import failure
		// rolls back cleanly instead of leaving partial data behind.
		await db.transaction(async (tx) => {
			if (data.resumes && Array.isArray(data.resumes) && data.resumes.length > 0) {
				await tx
					.insert(resumes)
					.values(data.resumes)
					.onConflictDoUpdate({
						target: resumes.id,
						set: {
							name: resumes.name,
							slug: resumes.slug,
							tags: resumes.tags,
							data: resumes.data,
							isLocked: resumes.isLocked,
							updatedAt: resumes.updatedAt,
						},
					});
			}

			if (data.applications && Array.isArray(data.applications) && data.applications.length > 0) {
				await tx
					.insert(applications)
					.values(data.applications)
					.onConflictDoUpdate({
						target: applications.id,
						set: {
							company: applications.company,
							role: applications.role,
							status: applications.status,
							updatedAt: applications.updatedAt,
						},
					});
			}

			if (data.masterCV) {
				await tx
					.insert(masterCV)
					.values({
						id: "master-cv",
						data: data.masterCV,
						updatedAt: new Date(),
					})
					.onConflictDoUpdate({
						target: masterCV.id,
						set: { data: data.masterCV, updatedAt: new Date() },
					});
			}

			if (data.settings && Array.isArray(data.settings) && data.settings.length > 0) {
				for (const s of data.settings) {
					await tx
						.insert(settings)
						.values({ key: s.key, value: s.value })
						.onConflictDoUpdate({ target: settings.key, set: { value: s.value } });
				}
			}
		});

		return { success: true };
	} catch (error) {
		console.error("Import failed", error);
		throw new Error(`Failed to import data: ${error instanceof Error ? error.message : String(error)}`);
	}
}
