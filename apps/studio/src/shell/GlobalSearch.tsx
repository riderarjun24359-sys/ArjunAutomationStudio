import { useCallback, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { UnifiedSearchHit, UnifiedSearchKind } from "@domain/olympus/index.js";
import { useStudio } from "../studio/StudioProvider";
import { Modal } from "../components/Modal";
import { EmptyState } from "../components/Feedback";
import { VirtualList } from "../components/VirtualList";
import { surfaceIdFromNavNode } from "../adapters/studio-session";

const ROW_HEIGHT = 46;
const VIEWPORT_HEIGHT = 322;
const RESULT_LIMIT = 150;

const KIND_FILTERS: readonly {
  readonly id: "all" | UnifiedSearchKind;
  readonly label: string;
}[] = [
  { id: "all", label: "Everything" },
  { id: "command", label: "Commands" },
  { id: "asset", label: "Assets" },
  { id: "navigation", label: "Places" },
];

/**
 * Global Search — one field over the Olympus Unified Search facade, which
 * composes the command registry, asset search index and navigation IA. No
 * second index is built in the UI.
 */
export function GlobalSearch() {
  const { session, closeOverlay, runCommand, announce } = useStudio();
  const { olympus, facade, creatorExperience } = session;
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"all" | UnifiedSearchKind>("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const inputId = useId();

  const hits = useMemo(
    () =>
      olympus.search.search({
        text: query,
        limit: RESULT_LIMIT,
        ...(kind === "all" ? {} : { kinds: [kind] }),
      }),
    [kind, olympus, query],
  );

  const clampedIndex = hits.length === 0 ? -1 : Math.min(activeIndex, hits.length - 1);

  const open = useCallback(
    (hit: UnifiedSearchHit) => {
      closeOverlay();
      if (hit.kind === "command") {
        runCommand(hit.id);
        return;
      }
      if (hit.kind === "navigation") {
        const surfaceId = surfaceIdFromNavNode(hit.id);
        const surface = surfaceId ? facade.surface(surfaceId) : undefined;
        if (surface) {
          navigate(surface.path);
          announce(`${surface.title} open`);
        }
        return;
      }
      creatorExperience.recentWorkHub.record({
        id: hit.id,
        title: hit.title,
        kind: "asset",
      });
      const workspace = facade.surface("workspace");
      if (workspace) {
        navigate(workspace.path);
      }
      announce(`${hit.title} opened in the workspace`);
    },
    [announce, closeOverlay, creatorExperience, facade, navigate, runCommand],
  );

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((index) => (hits.length === 0 ? 0 : (index + 1) % hits.length));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((index) =>
          hits.length === 0 ? 0 : (index - 1 + hits.length) % hits.length,
        );
      } else if (event.key === "Enter") {
        const hit = hits[clampedIndex];
        if (hit) {
          event.preventDefault();
          open(hit);
        }
      }
    },
    [clampedIndex, hits, open],
  );

  return (
    <Modal
      title="Search everything"
      description="Commands, assets and places from one index."
      onClose={closeOverlay}
      initialFocus={inputRef}
      variant="palette"
      footer={
        <span className="dialog-hint">
          {hits.length} result{hits.length === 1 ? "" : "s"} · <kbd>Enter</kbd> to
          open · <kbd>Esc</kbd> to close
        </span>
      }
    >
      <label className="sr-only" htmlFor={inputId}>
        Search commands, assets and places
      </label>
      <input
        id={inputId}
        ref={inputRef}
        className="palette-input"
        type="search"
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        placeholder="Search assets, commands, places…"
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

      <div className="filter-row" role="group" aria-label="Result kind">
        {KIND_FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={`filter-chip${kind === filter.id ? " selected" : ""}`}
            aria-pressed={kind === filter.id}
            onClick={() => {
              setKind(filter.id);
              setActiveIndex(0);
            }}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div
        id={listId}
        role="listbox"
        aria-label="Search results"
        className="palette-results"
      >
        <VirtualList
          items={hits}
          rowHeight={ROW_HEIGHT}
          height={VIEWPORT_HEIGHT}
          getKey={(hit) => `${hit.kind}:${hit.id}`}
          rowProps={(hit, index) => ({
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
              open(hit);
            },
          })}
          emptyState={
            <EmptyState
              headline="Nothing matched that search"
              guidance="Search covers command titles, asset names and navigation places. Try fewer words."
            />
          }
          renderRow={(hit) => (
            <>
              <span className="result-main">
                <span className="result-title">{hit.title}</span>
                <span className="result-sub">{hit.source}</span>
              </span>
              <span className="result-meta">
                <span className="tag" data-kind={hit.kind}>
                  {hit.kind}
                </span>
              </span>
            </>
          )}
        />
      </div>
    </Modal>
  );
}
