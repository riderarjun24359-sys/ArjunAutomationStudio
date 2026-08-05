import { useLayoutEffect } from "react";
import { resolveAdlTokens } from "@domain/workspace/index.js";
import { useStudio } from "../studio/StudioProvider";

/**
 * Applies the active theme's ADL role tokens to the document as CSS custom
 * properties. Token values come from the Theme Manager — the stylesheet only
 * consumes them, so themes never fork the visual contract.
 */
export function ThemeProvider(): null {
  const { session, themeId, reducedMotion } = useStudio();

  useLayoutEffect(() => {
    const resolved = resolveAdlTokens(session.shell.theme);
    const root = document.documentElement;

    for (const [variable, value] of Object.entries(resolved.variables)) {
      root.style.setProperty(variable, value);
    }
    root.dataset["theme"] = resolved.themeId;
    root.dataset["themeBase"] = resolved.base;
    root.style.colorScheme = resolved.base === "light" ? "light" : "dark";
  }, [session, themeId]);

  useLayoutEffect(() => {
    document.documentElement.dataset["reducedMotion"] = reducedMotion
      ? "true"
      : "false";
  }, [reducedMotion]);

  return null;
}
