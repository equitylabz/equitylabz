import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { BrandMark } from "./BrandMark";
import { LEGAL_PAGES, LEGAL_VERSION, OPERATOR_NAME, PRIVACY_EMAIL } from "@/lib/legal";

export function LegalLinks({ className = "" }: { className?: string }) {
  return (
    <nav aria-label="Privacy and terms" className={`flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium ${className}`}>
      {LEGAL_PAGES.map((page) => (
        <Link key={page.to} to={page.to} className="text-primary underline-offset-4 hover:underline">{page.label}</Link>
      ))}
    </nav>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold text-foreground">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-foreground [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">{children}</div>
    </section>
  );
}

export function PrivacyContact() {
  return <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>;
}

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <main className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10">
        <Link to="/auth" className="flex w-fit items-center gap-3" aria-label="Equitylabz sign-in">
          <BrandMark size={72} />
          <span className="font-display text-xl font-bold text-foreground">Equity<span className="text-brand-labz">labz</span></span>
        </Link>
        <article className="space-y-8 rounded-3xl border bg-card-strong p-6 shadow-card sm:p-10">
          <header className="space-y-3 border-b pb-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{LEGAL_VERSION}</p>
            <h1 className="text-3xl font-bold text-foreground">{title}</h1>
            <p className="text-base leading-relaxed text-muted-foreground">{intro}</p>
          </header>
          {children}
          <footer className="space-y-3 border-t pt-6 text-sm text-muted-foreground">
            <p>Operated by {OPERATOR_NAME}. Questions or requests: <a className="font-medium text-primary underline" href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a></p>
            <LegalLinks />
            <Link to="/auth" className="inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">Back to sign in</Link>
          </footer>
        </article>
      </main>
    </div>
  );
}
