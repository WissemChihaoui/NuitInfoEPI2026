// Accessibility helpers: skip link + polite live region announcing where the visitor is.
import { useMuseum } from "../state/MuseumProvider";

export function SkipLink() {
  const { t } = useMuseum();
  return (
    <a href="#places" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-cyan-neon focus:px-4 focus:py-2 focus:font-display focus:text-night">
      {t.skip}
    </a>
  );
}

export function Announcer() {
  const { announce } = useMuseum();
  return (
    <p className="sr-only" aria-live="polite" role="status">
      {announce}
    </p>
  );
}
