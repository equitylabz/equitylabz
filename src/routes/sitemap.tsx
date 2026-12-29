import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, Section } from "@/components/app/LegalPage";
import { PUBLIC_PAGES } from "@/lib/legal";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/sitemap")({
  staticData: { sitemap: true },
  head: () => pageHead("Full sitemap", "Every public Equitylabz page: sign-in, the guest demo and our legal information.", "/sitemap"),
  component: SitemapPage,
});

function SitemapPage() {
  return (
    <LegalPage title="Full sitemap" intro="Every page you can open without signing in. Student, teacher and administrator areas are private and need a school account.">
      {(["App", "Legal"] as const).map((group) => (
        <Section key={group} title={group}>
          <ul>
            {PUBLIC_PAGES.filter((page) => page.group === group).map((page) => (
              <li key={page.to}>
                {page.to === "/demo" ? <Link to="/demo" search={{ panel: "tower" }}>{page.label}</Link> : <Link to={page.to}>{page.label}</Link>} — {page.hint}
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </LegalPage>
  );
}
