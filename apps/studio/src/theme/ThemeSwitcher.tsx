import { useCallback, useId, useMemo } from "react";
import { useStudio } from "../studio/StudioProvider";
import { chordFor, formatChord } from "../studio/shell-commands";

/**
 * Theme selector bound to the Theme Manager. The list is derived from the
 * registry so enterprise brand kits appear without a UI change.
 */
export function ThemeSwitcher() {
  const { session, themeId, announce, revision } = useStudio();
  const { shell } = session;
  const selectId = useId();

  const themes = useMemo(() => {
    void revision;
    return shell.theme.list();
  }, [revision, shell]);

  const onChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      const applied = shell.theme.setActive(event.target.value);
      announce(`${applied.name} theme active`);
    },
    [announce, shell],
  );

  const chord = chordFor(shell, "shell.cycleTheme");

  return (
    <div className="theme-switcher">
      <label className="theme-switcher__label" htmlFor={selectId}>
        Theme
      </label>
      <select
        id={selectId}
        className="theme-switcher__select"
        value={themeId}
        onChange={onChange}
        title={chord ? `Cycle with ${formatChord(chord)}` : "Select theme"}
      >
        {themes.map((theme) => (
          <option key={theme.id} value={theme.id}>
            {theme.name}
          </option>
        ))}
      </select>
    </div>
  );
}
