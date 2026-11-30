import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { PageHeader } from "@/components/app/Page";
import { CertificateBanner, ModuleList } from "@/components/app/LessonPreview";

export const Route = createFileRoute("/_authenticated/equityed")({
  head: () => pageHead("Equitylabz", "The 10-module financial literacy micro-course."),
  component: Equitylabz,
});

function Equitylabz() {
  return (
    <div className="space-y-6">
      <PageHeader title="Equitylabz" intro="Financial literacy, learned by doing · Interactive lessons 1, 2 and 5 · Curriculum previews for all ten modules" />
      <CertificateBanner />
      <ModuleList />
    </div>
  );
}
