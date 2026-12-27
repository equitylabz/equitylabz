import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { pageHead } from "@/lib/head";
import { PortfolioDemo } from "@/components/app/PortfolioDemo";

export const Route = createFileRoute("/_authenticated/portfolio")({
  staticData: { sitemap: false },
  validateSearch: z.object({ health: z.string().optional() }),
  head: () =>
    pageHead(
      "Portfolio",
      "Your $10,000 practice portfolio with Radar decision context, latest-close orders, morning health checks and evidence-based reflections.",
    ),
  component: PortfolioDemo,
});
