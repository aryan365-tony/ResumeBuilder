content = """import { Textarea } from "@reactive-resume/ui/components/textarea";
import { cn } from "@reactive-resume/utils/style";
import { useState, useEffect } from "react";

type Props = {
\tvalue: string;
\tonChange: (value: string) => void;
\tstyle?: React.CSSProperties;
\tclassName?: string;
\teditorClassName?: string;
};

export function RichInput({ value, onChange, style, className, editorClassName }: Props) {
\tconst [internalValue, setInternalValue] = useState(value);

\tuseEffect(() => {
\t\tsetInternalValue(value);
\t}, [value]);

\treturn (
\t\t<Textarea
\t\t\tvalue={internalValue}
\t\t\tonChange={(e) => {
\t\t\t\tsetInternalValue(e.target.value);
\t\t\t\tonChange(e.target.value);
\t\t\t}}
\t\t\tclassName={cn("min-h-[200px] font-mono text-sm", className, editorClassName)}
\t\t\tstyle={style}
\t\t/>
\t);
}
"""

with open("src/components/input/rich-input.tsx", "w") as f:
    f.write(content)
