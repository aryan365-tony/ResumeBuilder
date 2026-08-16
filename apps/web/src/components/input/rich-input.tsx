import { useEffect, useState } from "react";
import { Textarea } from "@reactive-resume/ui/components/textarea";
import { cn } from "@reactive-resume/utils/style";

type Props = {
	value: string;
	onChange: (value: string) => void;
	style?: React.CSSProperties;
	className?: string;
	editorClassName?: string;
};

export function RichInput({ value, onChange, style, className, editorClassName }: Props) {
	const [internalValue, setInternalValue] = useState(value);

	useEffect(() => {
		setInternalValue(value);
	}, [value]);

	return (
		<Textarea
			value={internalValue}
			onChange={(e) => {
				setInternalValue(e.target.value);
				onChange(e.target.value);
			}}
			className={cn("min-h-[200px] font-mono text-sm", className, editorClassName)}
			style={style}
		/>
	);
}
