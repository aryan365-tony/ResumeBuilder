import { dialogTypeSchema } from "./apps/web/src/dialogs/schemas";
import z from "zod";

type DialogSchema = z.infer<typeof dialogTypeSchema>;
export type DialogData<T extends DialogSchema["type"]> = Extract<DialogSchema, { type: T }>["data"];
type AwardData = DialogData<"resume.sections.awards.create">;

const test: AwardData = undefined as any;
test?.item;
