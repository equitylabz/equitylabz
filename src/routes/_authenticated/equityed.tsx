import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { PageHeader } from "@/components/app/Page";
import { CertificateBanner, ModuleList } from "@/components/app/LessonPreview";

export const Route = createFileRoute("/_authenticated/equityed")({
  validateSearch: (search: Record<string, unknown>): { open?: number } => {
    const n = Number(search["open"]);
    return Number.isInteger(n) && n >= 1 && n <= 10 ? { open: n } : {};
  },
  head: () => pageHead("Equitylabz", "The 10-module financial literacy micro-course."),
  component: Equitylabz,
});

function Equitylabz() {
  const { open } = Route.useSearch();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Equitylabz"
        intro="Financial literacy, learned by doing · 15-slide decks and teaching kits for all ten modules · Module 1 complete; other decks are expansion drafts"
      />
      <CertificateBanner />
      <ModuleList {...(open ? { initialOpen: open } : {})} />
    </div>
  );
}
