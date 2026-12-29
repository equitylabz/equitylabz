/** Operator details shown on the legal pages. Correct them here only. */
export const OPERATOR_NAME = "Equitylabz (ABN 79 063 424 530)";
export const PRIVACY_EMAIL = "admin@equitylabz.com.au";
export const LEGAL_VERSION = "Updated · 29 December 2026";
export const HOSTING_LOCATION = "the Asia Pacific region (Mumbai, India)";

export const LEGAL_PAGES = [
  { to: "/privacy", label: "Privacy policy" },
  { to: "/collection-notice", label: "Collection notice" },
  { to: "/terms", label: "Terms of use" },
  { to: "/trust", label: "Trust & safety" },
] as const;

/** Global footer wording. Status claims (ST4S, ASIC, university) stay on /trust only. */
export const LEGAL_NOTICE =
  "Equitylabz is an educational simulation using practice money only. Market information is shown for learning purposes, is end-of-day or dated where applicable, and may be sample or delayed. It is general information only, does not take into account your personal objectives, financial situation or needs, and is not financial, investment, legal or tax advice. Nothing here is a recommendation to buy, sell or hold any investment. Information may contain errors or delays. Do not rely on Equitylabz to make real investment, borrowing or tax decisions; speak to a licensed financial adviser, lawyer or tax agent. Do not redistribute platform content or data without permission.";
export const COPYRIGHT_LINE = `© 2026 ${OPERATOR_NAME}. All rights reserved.`;

export const FOOTER_LINKS = [
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms of Use" },
  { to: "/trust", label: "Trust & Safety" },
  { to: "/sitemap", label: "Full Sitemap" },
] as const;

/** Pages anyone can open without signing in; the only pages the Full Sitemap lists. */
export const PUBLIC_PAGES = [
  { to: "/auth", label: "Sign in", hint: "School sign-in for students and teachers", group: "App" },
  { to: "/demo", label: "Guest demo", hint: "Sample classroom preview, no account needed", group: "App" },
  { to: "/privacy", label: "Privacy Policy", hint: "What we collect and how it is handled", group: "Legal" },
  { to: "/collection-notice", label: "Collection Notice", hint: "Short notice for schools and families", group: "Legal" },
  { to: "/terms", label: "Terms of Use", hint: "Rules for using the simulation", group: "Legal" },
  { to: "/trust", label: "Trust & Safety", hint: "What is in place today and what is not yet", group: "Legal" },
] as const;
