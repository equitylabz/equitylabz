import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  staticData: { sitemap: false },
  beforeLoad: () => {
    throw redirect({ to: "/auth" });
  },
  head: () => ({
    meta: [
      { title: "Equitylabz — Financial literacy for high schools" },
      { name: "description", content: "Sign in to Equitylabz: lessons, a practice portfolio and the ASX Radar for Australian classrooms." },
      { property: "og:title", content: "Equitylabz" },
      { property: "og:description", content: "Financial literacy for Australian high schools, learned by doing." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
