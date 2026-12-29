import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { sitemapStaticPaths, sitemapXML } from "@/lib/sitemap";
import { FOOTER_LINKS, PUBLIC_PAGES } from "@/lib/legal";
import { NAV } from "@/lib/nav";

describe("public-only app sitemap", () => {
  it("lists public sign-in and information but never recovery pages or an excluded classroom subtree", () => {
    const root = createRootRoute({ staticData: { sitemap: false } });
    const privacy = createRoute({ getParentRoute: () => root, path: "/privacy", staticData: { sitemap: true } });
    const auth = createRoute({ getParentRoute: () => root, path: "/auth", staticData: { sitemap: true } });
    const recovery = createRoute({ getParentRoute: () => root, path: "/reset-password", staticData: { sitemap: false } });
    const classroom = createRoute({ getParentRoute: () => root, id: "classroom", staticData: { sitemap: "exclude-subtree" } });
    const portfolio = createRoute({ getParentRoute: () => classroom, path: "/portfolio", staticData: { sitemap: true } });
    const router = createRouter({ routeTree: root.addChildren([privacy, auth, recovery, classroom.addChildren([portfolio])]) });
    expect(sitemapStaticPaths(router)).toEqual(["/auth", "/privacy"]);
  });

  it("uses only the configured public origin and omits invented modification dates", () => {
    const xml = sitemapXML("https://app.equitylabz.com.au", [{ path: "/trust" }, { path: "/trust" }]);
    expect(xml.match(/<loc>/g)).toHaveLength(1);
    expect(xml).toContain("<loc>https://app.equitylabz.com.au/trust</loc>");
    expect(xml).not.toContain("lastmod");
  });

  it("rejects unsafe paths rather than publishing URLs outside the app", () => {
    for (const path of ["//other.example/privacy", "/privacy?token=private", "/privacy#section"]) {
      expect(() => sitemapXML("https://app.equitylabz.com.au", [{ path }])).toThrow("Invalid sitemap path");
    }
  });

  it("lists only public pages on the Full Sitemap and leaves Collection Notice out of the footer", () => {
    const signedIn = new Set<string>(NAV.map((item) => item.to));
    expect(PUBLIC_PAGES.map((page) => page.to)).toEqual(["/auth", "/demo", "/privacy", "/collection-notice", "/terms", "/trust"]);
    expect(PUBLIC_PAGES.filter((page) => signedIn.has(page.to))).toEqual([]);
    expect(FOOTER_LINKS.map((link) => link.label)).toEqual(["Privacy Policy", "Terms of Use", "Trust & Safety", "Full Sitemap"]);
  });
});
