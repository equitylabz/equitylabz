import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { PageHeader } from "@/components/app/Page";
import { CertificateBanner, ModuleList } from "@/components/app/LessonPreview";

export const Route = createFileRoute("/_authenticated/equityed")({
  head: () => pageHead("EquityED", "The 10-module financial literacy micro-course."),
  component: EquityED,
});

function EquityED() {
  return (
    <div className="space-y-6">
      <PageHeader title="EquityED" intro="Financial literacy, learned by doing · Interactive lessons 1, 2 and 5 · Curriculum previews for all ten modules" />
      <CertificateBanner />
      <ModuleList />
    </div>
  );
}
