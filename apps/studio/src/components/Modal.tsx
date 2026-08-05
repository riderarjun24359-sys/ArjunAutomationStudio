import { useCallback, useEffect, useId, useRef, type ReactNode, type RefObject } from "react";
import { useFocusTrap } from "../hooks/useFocusTrap";

export interface ModalProps {
  readonly title: string;
  readonly description?: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
  /** Element focused when the dialog opens (defaults to first focusable). */
  readonly initialFocus?: RefObject<HTMLElement | null>;
  readonly footer?: ReactNode;
  readonly variant?: "palette" | "panel";
}

/**
 * Modal surface at ADL elev.4 — scrim, focus trap, Escape to dismiss, and a
 * labelled dialog role (ADL COMPONENTS-24).
 */
export function Modal({
  title,
  description,
  onClose,
  children,
  initialFocus,
  footer,
  variant = "panel",
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useFocusTrap(dialogRef, true, initialFocus);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const onScrimMouseDown = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) {
        onClose();
      }
    },
    [onClose],
  );

  return (
    <div
      className="scrim"
      onMouseDown={onScrimMouseDown}
      data-variant={variant}
    >
      <div
        ref={dialogRef}
        className={`dialog dialog-${variant}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        {...(description ? { "aria-describedby": descriptionId } : {})}
      >
        <header className="dialog-head">
          <h2 className="dialog-title" id={titleId}>
            {title}
          </h2>
          <button
            type="button"
            className="btn btn-icon"
            onClick={onClose}
            aria-label={`Close ${title}`}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </header>
        {description ? (
          <p className="dialog-desc" id={descriptionId}>
            {description}
          </p>
        ) : null}
        <div className="dialog-body">{children}</div>
        {footer ? <footer className="dialog-foot">{footer}</footer> : null}
      </div>
    </div>
  );
}
