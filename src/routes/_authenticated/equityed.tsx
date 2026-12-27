import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { PageHeader } from "@/components/app/Page";
import { CertificateBanner, ModuleList } from "@/components/app/LessonPreview";

export const Route = createFileRoute("/_authenticated/equityed")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { open?: number } => {
    const n = Number(search["open"]);
    return Number.isInteger(n) && n >= 1 && n <= 10 ? { open: n } : {};
  },
  head: () => pageHead("Equity Literacy", "Explore Equity Literacy: ten financial literacy modules with learning activities, mastery checks and teaching kits."),
  component: EquityLiteracy,
});

function EquityLiteracy() {
  const { open } = Route.useSearch();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Equity Literacy"
        intro="Three progressive phases · complete interactive decks for Modules 1–7 · teaching kits and expansion drafts for Modules 8–10"
      />
      <CertificateBanner />
      <ModuleList {...(open ? { initialOpen: open } : {})} />
    </div>
  );
}
