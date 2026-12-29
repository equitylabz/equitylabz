import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { COPYRIGHT_LINE, FOOTER_LINKS, LEGAL_NOTICE } from "@/lib/legal";

const TAP =
  "inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-legal-mint underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-legal-mint";

/** Shown once, below every page, from the root layout. */
export function LegalFooter() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <footer className="bg-legal-surface text-legal-ink print:hidden" aria-label="Legal information">
      <div className="mx-auto max-w-5xl px-4 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6">
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="legal-footer-notice"
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-legal-line px-4 text-left text-base font-bold text-legal-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-legal-mint"
        >
          Legal
          <ChevronDown className={`size-5 shrink-0 text-legal-mint transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
        <p id="legal-footer-notice" hidden={!open} className="mt-4 max-w-3xl px-1 text-sm leading-relaxed text-legal-ink">
          {LEGAL_NOTICE}
        </p>
        <p className="mt-5 px-1 text-sm text-legal-ink">{COPYRIGHT_LINE}</p>
        <nav aria-label="Legal links" className="mt-2 flex flex-wrap items-center gap-x-1 gap-y-1">
          <button
            type="button"
            className={TAP}
            aria-label="Open legal information"
            onClick={() => {
              setOpen(true);
              toggle.current?.focus();
              toggle.current?.scrollIntoView({ block: "nearest" });
            }}
          >
            Legal
          </button>
          {FOOTER_LINKS.map((item) => (
            <span key={item.to} className="inline-flex items-center gap-1">
              <span aria-hidden className="hidden text-legal-line sm:inline">|</span>
              <Link to={item.to} className={TAP}>{item.label}</Link>
            </span>
          ))}
        </nav>
      </div>
    </footer>
  );
}
