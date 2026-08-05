import { useStudio } from "../studio/StudioProvider";

/**
 * Single polite live region for the whole shell. Announcements are made through
 * the Accessibility Layer (`announce`), which also records them for audit; this
 * component only mirrors the latest message into the DOM.
 */
export function LiveRegion() {
  const { liveMessage } = useStudio();
  return (
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {liveMessage}
    </div>
  );
}
