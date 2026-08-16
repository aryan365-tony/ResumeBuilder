import z from "zod";
import { resumeDialogSchemas } from "./apps/web/src/dialogs/resume/schema";

const u = z.discriminatedUnion("type", resumeDialogSchemas);
