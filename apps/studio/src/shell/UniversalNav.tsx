import { useCallback, useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { NavigationRegionId } from "@domain/kernel/index.js";
import type { StudioSurfaceId } from "@domain/v1-production/index.js";
import { useStudio } from "../studio/StudioProvider";
import {
  NAV_REGION_ORDER,
  navNodeId,
  surfaceIdFromNavNode,
} from "../adapters/studio-session";
import { chordFor, formatChord } from "../studio/shell-commands";

interface NavEntry {
  readonly nodeId: string;
  readonly surfaceId: StudioSurfaceId;
  readonly label: string;
  readonly description: string;
  readonly path: string;
  readonly chord: string | undefined;
}

interface NavGroup {
  readonly regionId: NavigationRegionId;
  readonly label: string;
  readonly entries: readonly NavEntry[];
}

/**
 * Universal navigation rail. Regions, nodes and ordering come from the Global
 * Navigation registry (kernel IA); routes come from the Studio Facade. The rail
 * uses roving tabindex so the whole tree costs one Tab stop.
 */
export function UniversalNav({ collapsed }: { readonly collapsed: boolean }) {
  const { session, revision, announce } = useStudio();
  const { shell, facade } = session;
  const navigate = useNavigate();
  const location = useLocation();
  const listRef = useRef<HTMLDivElement>(null);

  const groups = useMemo<readonly NavGroup[]>(() => {
    void revision;
    const regions = new Map(
      shell.navigation.listRegions().map((region) => [region.id, region]),
    );
    return NAV_REGION_ORDER.flatMap((regionId) => {
      const region = regions.get(regionId);
      if (!region) return [];
      const entries = shell.navigation
        .listNodes(regionId)
        .flatMap<NavEntry>((node) => {
          const surfaceId = surfaceIdFromNavNode(node.id);
          if (!surfaceId) return [];
          const surface = facade.surface(surfaceId);
          if (!surface) return [];
          return [
            {
              nodeId: node.id,
              surfaceId,
              label: node.label ?? surface.title,
              description: surface.description,
              path: surface.path,
              chord: chordFor(shell, `shell.goto.${surfaceId}`),
            },
          ];
        });
      return entries.length === 0
        ? []
        : [{ regionId, label: region.label, entries }];
    });
  }, [facade, revision, shell]);

  const flat = useMemo(
    () => groups.flatMap((group) => group.entries),
    [groups],
  );

  const activePath = location.pathname;
  const activeIndex = useMemo(() => {
    const exact = flat.findIndex((entry) => entry.path === activePath);
    if (exact >= 0) return exact;
    let best = -1;
    let bestLength = 0;
    flat.forEach((entry, index) => {
      if (
        entry.path !== "/" &&
        activePath.startsWith(entry.path) &&
        entry.path.length > bestLength
      ) {
        best = index;
        bestLength = entry.path.length;
      }
    });
    return best;
  }, [activePath, flat]);

  // Keep the navigation registry's active node aligned with the router so the
  // trail, activity log and search all agree on where the creator is.
  useEffect(() => {
    const entry = flat[activeIndex];
    if (!entry) return;
    if (shell.navigation.getActiveNodeId() === entry.nodeId) return;
    shell.navigation.activate(entry.nodeId);
  }, [activeIndex, flat, shell]);

  const focusItem = useCallback((index: number) => {
    const nodes = listRef.current?.querySelectorAll<HTMLAnchorElement>(
      "a[data-nav-item]",
    );
    nodes?.item(index)?.focus();
  }, []);

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      const current = Number(
        (event.target as HTMLElement).dataset["navIndex"] ?? "-1",
      );
      if (current < 0) return;
      const last = flat.length - 1;
      let next = -1;
      if (event.key === "ArrowDown") next = Math.min(last, current + 1);
      else if (event.key === "ArrowUp") next = Math.max(0, current - 1);
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = last;
      if (next < 0) return;
      event.preventDefault();
      focusItem(next);
    },
    [flat.length, focusItem],
  );

  const go = useCallback(
    (entry: NavEntry) => {
      shell.navigation.activate(navNodeId(entry.surfaceId));
      navigate(entry.path);
      announce(`${entry.label} open`);
    },
    [announce, navigate, shell],
  );

  return (
    <nav
      className="app-nav"
      aria-label="Primary"
      data-collapsed={collapsed ? "true" : "false"}
    >
      <div ref={listRef} onKeyDown={onKeyDown}>
        {groups.map((group) => (
          <div className="nav-group" key={group.regionId}>
            <div className="nav-label" id={`nav-region-${group.regionId}`}>
              {group.label}
            </div>
            <ul
              className="nav-list"
              aria-labelledby={`nav-region-${group.regionId}`}
            >
              {group.entries.map((entry) => {
                const index = flat.indexOf(entry);
                const isActive = index === activeIndex;
                return (
                  <li key={entry.nodeId}>
                    <a
                      href={entry.path}
                      data-nav-item="true"
                      data-nav-index={index}
                      className={`nav-link${isActive ? " active" : ""}`}
                      aria-current={isActive ? "page" : undefined}
                      tabIndex={
                        index === (activeIndex < 0 ? 0 : activeIndex) ? 0 : -1
                      }
                      title={entry.description}
                      onClick={(event) => {
                        event.preventDefault();
                        go(entry);
                      }}
                    >
                      <span className="nav-text">{entry.label}</span>
                      {entry.chord && !collapsed ? (
                        <kbd className="nav-chord">
                          {formatChord(entry.chord)}
                        </kbd>
                      ) : null}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
