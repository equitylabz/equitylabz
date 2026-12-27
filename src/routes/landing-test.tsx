import { createFileRoute } from "@tanstack/react-router";
import { LandingTower } from "@/components/landing/LandingTower";
import landingCss from "@/components/landing/landing.css?url";

const TITLE = "Equity Tower landing sample — Equitylabz";
const DESCRIPTION = "Ride the Equity Tower: a financial-literacy simulation for Years 9–12 with practice money, dated end-of-day data and evidence at every floor.";

export const Route = createFileRoute("/landing-test")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: landingCss },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Newsreader:ital,opsz,wght@1,6..72,500&display=swap" },
    ],
  }),
  component: LandingTower,
});
