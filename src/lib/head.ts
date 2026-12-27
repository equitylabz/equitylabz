export function pageHead(title: string, description: string, path?: string) {
  const full = `${title} — Equitylabz`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(path ? [{ property: "og:url", content: `https://app.equitylabz.com.au${path}` }] : []),
    ],
    ...(path ? { links: [{ rel: "canonical", href: `https://app.equitylabz.com.au${path}` }] } : {}),
  };
}
