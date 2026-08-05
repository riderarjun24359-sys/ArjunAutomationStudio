import type { ReactNode } from "react";

export interface SkeletonProps {
  readonly lines?: number;
  readonly label?: string;
}

/**
 * AML-19 skeleton rail — low-contrast shimmer on panel blocks, static under
 * reduced motion (handled in the stylesheet).
 */
export function Skeleton({ lines = 3, label = "Loading" }: SkeletonProps) {
  return (
    <div className="skeleton" role="status" aria-busy="true" aria-label={label}>
      {Array.from({ length: lines }, (_, index) => (
        <div
          key={index}
          className="skeleton-line"
          style={{ width: `${100 - index * 12}%` }}
        />
      ))}
    </div>
  );
}

export function RouteSkeleton({ title }: { title: string }) {
  return (
    <div className="workbench">
      <div className="page-hero">
        <div className="skeleton-line skeleton-title" />
      </div>
      <Skeleton lines={4} label={`Loading ${title}`} />
    </div>
  );
}

export interface EmptyStateProps {
  readonly headline: string;
  readonly guidance: string;
  readonly primaryAction?: ReactNode;
  readonly secondaryAction?: ReactNode;
}

/** EXPERIENCE-31 empty state: name the gap, then offer the next best action. */
export function EmptyState({
  headline,
  guidance,
  primaryAction,
  secondaryAction,
}: EmptyStateProps) {
  return (
    <div className="empty-state">
      <p className="empty-headline">{headline}</p>
      <p className="empty-guidance">{guidance}</p>
      {primaryAction || secondaryAction ? (
        <div className="button-row">
          {primaryAction}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
}
