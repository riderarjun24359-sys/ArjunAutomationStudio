import {
  useCallback,
  useMemo,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type UIEvent,
} from "react";

/** Standard div attributes plus `data-*` hooks used for ADL state styling. */
export type RowAttributes = HTMLAttributes<HTMLDivElement> & {
  readonly [key: `data-${string}`]: string | undefined;
};

export interface VirtualListProps<T> {
  readonly items: readonly T[];
  readonly rowHeight: number;
  readonly height: number;
  /** Rows rendered beyond the viewport to keep scrolling smooth. */
  readonly overscan?: number;
  readonly renderRow: (item: T, index: number) => ReactNode;
  readonly getKey: (item: T, index: number) => string;
  readonly listProps?: RowAttributes;
  /**
   * Attributes for the row wrapper — roles such as `option`/`listitem` belong
   * here so the container's role owns them directly.
   */
  readonly rowProps?: (item: T, index: number) => RowAttributes;
  readonly emptyState?: ReactNode;
}

/**
 * Fixed-height windowing for long result and notification lists
 * (EXPERIENCE-37: virtualize centre lists). Only the visible slice mounts, so
 * a thousand hits cost the same as a dozen.
 */
export function VirtualList<T>({
  items,
  rowHeight,
  height,
  overscan = 4,
  renderRow,
  getKey,
  listProps,
  rowProps,
  emptyState,
}: VirtualListProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);

  const onScroll = useCallback((event: UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop);
  }, []);

  const { start, visible, offset } = useMemo(() => {
    const first = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
    const count = Math.ceil(height / rowHeight) + overscan * 2;
    const last = Math.min(items.length, first + count);
    return {
      start: first,
      visible: items.slice(first, last),
      offset: first * rowHeight,
    };
  }, [height, items, overscan, rowHeight, scrollTop]);

  if (items.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  const viewportStyle: CSSProperties = { height, overflowY: "auto" };
  const spacerStyle: CSSProperties = {
    height: items.length * rowHeight,
    position: "relative",
  };
  const windowStyle: CSSProperties = {
    transform: `translateY(${offset}px)`,
    position: "absolute",
    insetInline: 0,
    top: 0,
  };

  return (
    <div
      className="virtual-list"
      style={viewportStyle}
      onScroll={onScroll}
      {...listProps}
    >
      {/* Spacer and window carry no semantics so row roles remain owned by the
          container role — the standard accommodation for windowed lists. */}
      <div style={spacerStyle} role="presentation">
        <div style={windowStyle} role="presentation">
          {visible.map((item, index) => {
            const absolute = start + index;
            return (
              <div
                key={getKey(item, absolute)}
                className="virtual-row"
                style={{ height: rowHeight }}
                {...rowProps?.(item, absolute)}
              >
                {renderRow(item, absolute)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
