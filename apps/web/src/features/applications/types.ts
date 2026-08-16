import type { applications } from "@/lib/db/schema";

export type Application = typeof applications.$inferSelect;
