import { Trans } from "@lingui/react/macro";
import { SectionBase } from "../shared/section-base";

export function InformationSectionBuilder() {
	return (
		<SectionBase type="information" className="space-y-4">
			<div className="space-y-2 rounded-md border p-5">
				<h4 className="font-medium tracking-tight">
					<Trans>Information</Trans>
				</h4>
				<div className="space-y-2 text-xs leading-normal">
					<Trans>
						<p>This is a private instance of CV Builder.</p>
					</Trans>
				</div>
			</div>
		</SectionBase>
	);
}
