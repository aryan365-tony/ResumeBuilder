import type { applications, masterCV, resumes } from "@/lib/db/schema";
import { useEffect, useState } from "react";
import { defaultResumeData } from "@reactive-resume/schema/resume/default";
import * as actions from "@/lib/db/actions";

type ResumeRecord = typeof resumes.$inferSelect;
type ApplicationRecord = typeof applications.$inferSelect;
type MasterCVRecord = typeof masterCV.$inferSelect;

export function useResumes() {
	const [data, setData] = useState<ResumeRecord[]>([]);
	useEffect(() => {
		actions.getResumes().then(setData).catch(console.error);
	}, []);
	return data;
}

export function useResume(id: string | undefined) {
	const [data, setData] = useState<ResumeRecord | undefined>();
	useEffect(() => {
		if (id)
			actions
				.getResume(id)
				.then((res) => setData(res || undefined))
				.catch(console.error);
	}, [id]);
	return data;
}

export async function getResume(id: string) {
	return actions.getResume(id);
}

export function useResumeTags() {
	const resumes = useResumes();
	const tagSet = new Set<string>();
	for (const r of resumes) {
		for (const t of r.tags) tagSet.add(t);
	}
	return Array.from(tagSet).sort();
}

export function useApplications() {
	const [data, setData] = useState<ApplicationRecord[]>([]);
	useEffect(() => {
		actions.getApplications().then(setData).catch(console.error);
	}, []);
	return data;
}

export function useApplication(id: string | undefined) {
	const [data, setData] = useState<ApplicationRecord | undefined>();
	useEffect(() => {
		if (id)
			actions
				.getApplication(id)
				.then((res) => setData(res || undefined))
				.catch(console.error);
	}, [id]);
	return data;
}

export function useApplicationTags() {
	const apps = useApplications();
	const tagSet = new Set<string>();
	for (const a of apps) {
		for (const t of a.tags) tagSet.add(t);
	}
	return Array.from(tagSet).sort();
}

export function useMasterCV() {
	const [data, setData] = useState<MasterCVRecord["data"]>(defaultResumeData as any);
	useEffect(() => {
		actions
			.getMasterCV()
			.then((res) => {
				if (res) setData(res.data as any);
			})
			.catch(console.error);
	}, []);
	return { id: "master-cv", data, updatedAt: new Date(), createdAt: new Date() } as unknown as MasterCVRecord;
}

export function useSettings(key: string, fallback = "") {
	const [value, setValue] = useState(fallback);
	useEffect(() => {
		actions
			.getSetting(key)
			.then((res) => {
				if (res !== undefined) setValue(res);
			})
			.catch(console.error);
	}, [key]);
	return value;
}

export const createResume = actions.createResume;
export const updateResume = actions.updateResume;
export const deleteResume = actions.deleteResume;

export const createApplication = actions.createApplication;
export const updateApplication = actions.updateApplication;
export const deleteApplication = actions.deleteApplication;

export const updateMasterCV = actions.updateMasterCV;
