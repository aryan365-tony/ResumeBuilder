import type { ApplicationStatus } from "@reactive-resume/schema/applications/data";
import type { ResumeData } from "@reactive-resume/schema/resume/data";
import { createId } from "@paralleldrive/cuid2";
import { boolean, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const resumes = pgTable("resumes", {
	id: text("id")
		.primaryKey()
		.$defaultFn(() => createId()),
	name: text("name").notNull(),
	slug: text("slug").notNull(),
	tags: jsonb("tags").$type<string[]>().default([]).notNull(),
	data: jsonb("data").$type<ResumeData>().notNull(),
	isLocked: boolean("is_locked").default(false).notNull(),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const applications = pgTable("applications", {
	id: text("id")
		.primaryKey()
		.$defaultFn(() => createId()),
	company: text("company").notNull(),
	role: text("role").notNull(),
	location: text("location"),
	salary: text("salary"),
	source: text("source"),
	sourceUrl: text("source_url"),
	jobDescription: text("job_description").notNull(),
	status: text("status").$type<ApplicationStatus>().notNull(),
	resumeId: text("resume_id").references(() => resumes.id, { onDelete: "set null" }),
	tags: jsonb("tags").$type<string[]>().default([]).notNull(),
	notes: text("notes"),
	archived: boolean("archived").default(false).notNull(),
	followUpAt: timestamp("follow_up_at"),
	followUpNote: text("follow_up_note").default("").notNull(),
	resumeFileUrl: text("resume_file_url"),
	resumeFileName: text("resume_file_name"),
	coverLetterUrl: text("cover_letter_url"),
	coverLetterName: text("cover_letter_name"),
	appliedAt: timestamp("applied_at").defaultNow().notNull(),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull(),
	activity: jsonb("activity").$type<any[]>().default([]).notNull(),
	contacts: jsonb("contacts").$type<any[]>().default([]).notNull(),
});

export const masterCV = pgTable("master_cv", {
	id: text("id").primaryKey().default("master-cv"),
	data: jsonb("data").$type<ResumeData>().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const settings = pgTable("settings", {
	key: text("key").primaryKey(),
	value: text("value").notNull(),
});
