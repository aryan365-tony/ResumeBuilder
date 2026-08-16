content = """import type { LeftSidebarSection } from "@/libs/resume/section";
import { t } from "@lingui/core/macro";
import { Plural, Trans } from "@lingui/react/macro";
import { plural } from "@lingui/core/macro";
import { LockSimpleIcon } from "@phosphor-icons/react";
import { useTransition, Fragment, useCallback, useRef } from "react";
import { toast } from "sonner";
import { match } from "ts-pattern";
import { Button } from "@reactive-resume/ui/components/button";
import { ScrollArea } from "@reactive-resume/ui/components/scroll-area";
import { Separator } from "@reactive-resume/ui/components/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@reactive-resume/ui/components/tooltip";
import { useCurrentResume, useIsResumeLocked, usePatchResume } from "@/features/resume/builder/draft";
import { updateResume } from "@/lib/db/actions";
import { getSectionIcon, getSectionTitle, leftSidebarSections } from "@/libs/resume/section";
import { BuilderSidebarEdge } from "../../-components/edge";
import { useBuilderSidebar } from "../../-store/sidebar";
import { BasicsSectionBuilder } from "./sections/basics";
import { CustomSectionBuilder } from "./sections/custom";
import { PictureSectionBuilder } from "./sections/picture";
import { SummarySectionBuilder } from "./sections/summary";
import { GenericSectionBuilder } from "./shared/generic-section";
import type { ProjectItem } from "@reactive-resume/schema/resume/data";

const buildProjectSubtitle = (item: ProjectItem) => {
const url = item.url.href.replace(/(^\w+:|^)\/\//, "");
return item.description ? `${item.description} ${url ? `(${url})` : ""}` : url;
};

function getSectionComponent(type: LeftSidebarSection) {
return match(type)
<PictureSectionBuilder />)
<BasicsSectionBuilder />)
=> <SummarySectionBuilder />)
<CustomSectionBuilder />)
(
ericSectionBuilder
y) => item.network}
y) => item.username}
Text={<Trans>Add a new profile</Trans>}
ce", () => (
ericSectionBuilder
ce"
y) => item.company}
y) => item.position || plural(item.roles.length, { one: "# role", other: "# roles" })}
Text={<Trans>Add a new experience</Trans>}
", () => (
ericSectionBuilder
"
y) => item.school}
y) => item.degree}
Text={<Trans>Add a new education</Trans>}
(
ericSectionBuilder
y) => item.name}
y}
Text={<Trans>Add a new project</Trans>}
(
ericSectionBuilder
y) => item.name}
y) => item.proficiency}
Text={<Trans>Add a new skill</Trans>}
guages", () => (
ericSectionBuilder
guages"
y) => item.language}
y) => item.fluency}
Text={<Trans>Add a new language</Trans>}
terests", () => (
ericSectionBuilder
terests"
y) => item.name}
y) => item.keywords?.join(", ")}
Text={<Trans>Add a new interest</Trans>}
(
ericSectionBuilder
y) => item.title}
y) => item.awarder}
Text={<Trans>Add a new award</Trans>}
s", () => (
ericSectionBuilder
s"
y) => item.name}
y) => item.issuer}
Text={<Trans>Add a new certification</Trans>}
s", () => (
ericSectionBuilder
s"
y) => item.title}
y) => item.publisher}
Text={<Trans>Add a new publication</Trans>}
teer", () => (
ericSectionBuilder
teer"
y) => item.organization}
y) => item.location}
Text={<Trans>Add a new volunteer experience</Trans>}
ces", () => (
ericSectionBuilder
ces"
y) => item.name}
y) => item.description}
Text={<Trans>Add a new reference</Trans>}
ction BuilderSidebarLeft() {
const scrollAreaRef = useRef<HTMLDivElement | null>(null);
const isLocked = useIsResumeLocked();

return (
ref={scrollAreaRef} className="@container h-[calc(100svh-3.5rem)] bg-background sm:ms-12">
ame="space-y-4 p-4">
ner />}

ame="m-0 min-w-0 space-y-4 border-0 p-0">
s.map((section) => (
t key={section}>
Component(section)}
t>
ction LockBanner() {
const resume = useCurrentResume();
const patchResume = usePatchResume();
const [isPending, startTransition] = useTransition();

const handleUnlock = () => {
sition(async () => {
updateResume(resume.id, { isLocked: false });
= false;
{
lock resume.`);
 (
ame="flex items-center gap-x-3 rounded-md border border-amber-500/30 bg-amber-500/10 p-3">
 className="size-5 shrink-0 text-amber-600 dark:text-amber-500" />
ame="min-w-0 flex-1">
ame="font-medium text-sm">
s>This resume is locked</Trans>
ame="text-muted-foreground text-xs">
s>Editing is disabled until you unlock it.</Trans>
 size="sm" variant="secondary" disabled={isPending} onClick={handleUnlock}>
s>Enable editing</Trans>
>
ction SidebarEdge() {
const { toggleSidebar } = useBuilderSidebar();

const scrollToSection = useCallback(
: LeftSidebarSection) => {
 ids are globally unique; document.getElementById reliably resolves the scroll target
uerying through the ScrollArea ref did not — its ref does not expose the scroll container).
t
tById(`sidebar-${section}`)
toView({ block: "start", inline: "nearest", behavior: "smooth" });
 (
ame="flex min-h-0 w-full flex-1 flex-col items-center gap-y-2 overflow-hidden">
ame="no-scrollbar min-h-0 w-full flex-1 overflow-y-auto overflow-x-hidden">
ame="flex min-h-full flex-col items-center justify-center gap-y-2">
s.map((section) => (
}>
der={

"
t="ghost"
Title(section)}
Click={() => scrollToSection(section)}
Icon(section)}
>
tent side="right" className="font-medium">
Title(section)}
tent>
open("apps/web/src/app/builder/[resumeId]/-sidebar/left/index.tsx", "w") as f:
    f.write(content)
