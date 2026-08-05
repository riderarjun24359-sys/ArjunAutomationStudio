import { useCallback, useId, useMemo, useRef, useState } from "react";
import { useStudio } from "../studio/StudioProvider";
import { Modal } from "../components/Modal";
import { EmptyState } from "../components/Feedback";
import { VirtualList } from "../components/VirtualList";
import { formatChord } from "../studio/shell-commands";

const ROW_HEIGHT = 46;
const VIEWPORT_HEIGHT = 322;
const RESULT_LIMIT = 200;

/**
 * Command Palette — the Workspace command registry rendered as a combobox.
 * Filtering, scoring and execution all happen in the headless palette; this
 * component contributes keyboard traversal and labelling only.
 */
export function CommandPalette() {
  const { session, closeOverlay, runCommand, announce, revision } = useStudio();
  const { shell } = session;
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const inputId = useId();

  const chordsByCommand = useMemo(() => {
    void revision;
    const map = new Map<string, string>();
    for (const binding of shell.shortcuts.list()) {
      if (!map.has(binding.commandId)) {
        map.set(binding.commandId, binding.chord);
      }
    }
    return map;
  }, [revision, shell]);

  const matches = useMemo(
    () => shell.commands.filter(query, RESULT_LIMIT),
    [query, shell],
  );

  const clampedIndex = matches.length === 0 ? -1 : Math.min(activeIndex, matches.length - 1);

  const execute = useCallback(
    (commandId: string, title: string) => {
      closeOverlay();
      runCommand(commandId);
      announce(`${title} ran`);
    },
    [announce, closeOverlay, runCommand],
  );

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((index) =>
          matches.length === 0 ? 0 : (index + 1) % matches.length,
        );
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((index) =>
          matches.length === 0 ? 0 : (index - 1 + matches.length) % matches.length,
        );
      } else if (event.key === "Enter") {
        const match = matches[clampedIndex];
        if (match) {
          event.preventDefault();
          execute(match.command.id, match.command.title);
        }
      }
    },
    [clampedIndex, execute, matches],
  );

  return (
    <Modal
      title="Command palette"
      description="Type to filter every registered Studio command."
      onClose={closeOverlay}
      initialFocus={inputRef}
      variant="palette"
      footer={
        <span className="dialog-hint">
          <kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Enter</kbd> to run ·{" "}
          <kbd>Esc</kbd> to close
        </span>
      }
    >
      <label className="sr-only" htmlFor={inputId}>
        Filter commands
      </label>
      <input
        id={inputId}
        ref={inputRef}
        className="palette-input"
        type="text"
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        placeholder="Run a command…"
        value={query}
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={
          clampedIndex >= 0 ? `${listId}-option-${clampedIndex}` : undefined
        }
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
        }}
        onKeyDown={onKeyDown}
      />

      <div
        id={listId}
        role="listbox"
        aria-label="Commands"
        className="palette-results"
      >
        <VirtualList
          items={matches}
          rowHeight={ROW_HEIGHT}
          height={VIEWPORT_HEIGHT}
          getKey={(match) => match.command.id}
          rowProps={(match, index) => ({
            id: `${listId}-option-${index}`,
            role: "option",
            "aria-selected": index === clampedIndex,
            className: `virtual-row result-row${
              index === clampedIndex ? " selected" : ""
            }`,
            onMouseEnter: () => {
              setActiveIndex(index);
            },
            onClick: () => {
              execute(match.command.id, match.command.title);
            },
          })}
          emptyState={
            <EmptyState
              headline="No command matches that"
              guidance="Try a shorter phrase, or search assets and navigation with global search."
            />
          }
          renderRow={(match) => {
            const chord = chordsByCommand.get(match.command.id);
            return (
              <>
                <span className="result-main">
                  <span className="result-title">{match.command.title}</span>
                  {match.command.description ? (
                    <span className="result-sub">
                      {match.command.description}
                    </span>
                  ) : null}
                </span>
                <span className="result-meta">
                  {match.command.category ? (
                    <span className="tag">{match.command.category}</span>
                  ) : null}
                  {chord ? <kbd>{formatChord(chord)}</kbd> : null}
                </span>
              </>
            );
          }}
        />
      </div>
    </Modal>
  );
}
