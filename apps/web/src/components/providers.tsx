"use client";

import type { Messages } from "@lingui/core";
import type { IconProps } from "@phosphor-icons/react";
import type { Locale } from "@reactive-resume/utils/locale";
import type { Theme } from "@/libs/theme";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { IconContext } from "@phosphor-icons/react";
import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { useEffect } from "react";
import { Toaster } from "@reactive-resume/ui/components/sonner";
import { TooltipProvider } from "@reactive-resume/ui/components/tooltip";
import { DialogManager } from "@/dialogs/manager";
import { CommandPalette } from "@/features/command-palette";
import { ThemeProvider } from "@/features/theme/provider";
import { ConfirmDialogProvider } from "@/hooks/use-confirm";
import { PromptDialogProvider } from "@/hooks/use-prompt";
import { isRTL } from "@/libs/locale";

const iconContextValue: IconProps = { size: 16, weight: "regular" };

type ProvidersProps = {
	children: React.ReactNode;
	initialTheme: Theme;
	initialLocale: Locale;
	initialMessages: Messages;
};

export function Providers({ children, initialTheme, initialLocale, initialMessages }: ProvidersProps) {
	// Only activate when the locale actually changes — calling this
	// unconditionally on every render pushes a state update into I18nProvider
	// (a subscribed child) from inside Providers' own render body, which
	// triggers React's "Cannot update a component while rendering a different
	// component" error on any subsequent re-render.
	if (i18n.locale !== initialLocale) {
		i18n.loadAndActivate({ locale: initialLocale, messages: initialMessages });
	}

	const dir = isRTL(initialLocale) ? "rtl" : "ltr";

	// Keep the DOM in sync when theme/locale change client-side (e.g. settings page)
	useEffect(() => {
		document.documentElement.lang = initialLocale;
		document.documentElement.dir = dir;
	}, [dir, initialLocale]);

	useEffect(() => {
		document.documentElement.classList.toggle("dark", initialTheme === "dark");
	}, [initialTheme]);

	return (
		<MotionConfig reducedMotion="user">
			<LazyMotion features={domAnimation}>
				<I18nProvider i18n={i18n}>
					<IconContext.Provider value={iconContextValue}>
						<ThemeProvider theme={initialTheme}>
							<HotkeysProvider>
								<DirectionProvider>
									<TooltipProvider>
										<ConfirmDialogProvider>
											<PromptDialogProvider>
												{children}
												<DialogManager />
												<CommandPalette />
												<Toaster richColors position="bottom-center" />
											</PromptDialogProvider>
										</ConfirmDialogProvider>
									</TooltipProvider>
								</DirectionProvider>
							</HotkeysProvider>
						</ThemeProvider>
					</IconContext.Provider>
				</I18nProvider>
			</LazyMotion>
		</MotionConfig>
	);
}
