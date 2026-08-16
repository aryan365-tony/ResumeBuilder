import { cn } from "@reactive-resume/utils/style";

type Props = React.ComponentProps<"div">;

export function Copyright({ className, ...props }: Props) {
	return (
		<div className={cn("text-muted-foreground/80 text-xs leading-relaxed", className)} {...props}>
			<p>
				<span>Elevate CV &copy; {new Date().getFullYear()}</span>
			</p>
			<p className="mt-4">
				<span>
					v<bdi>{process.env.NEXT_PUBLIC_APP_VERSION || "4.0.0"}</bdi>
				</span>
			</p>
		</div>
	);
}
