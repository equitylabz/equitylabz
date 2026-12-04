import { Compass, GraduationCap, Eye, PieChart, Trophy, SlidersHorizontal, MessageCircleQuestion, type LucideIcon } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { RadarQuadrantIcon } from "@/components/app/BrandIcons";

export type NavTone = "emerald" | "teal" | "sky" | "navy" | "amber" | "slate";

export type NavItem = {
  to: "/dashboard" | "/equityed" | "/watchlist" | "/portfolio" | "/radar" | "/competition" | "/settings" | "/coach";
  label: string;
  hint: string;
  icon: LucideIcon | ComponentType<SVGProps<SVGSVGElement>>;
  tone: NavTone;
};

export const NAV: NavItem[] = [
  { to: "/dashboard", label: "Get Started", hint: "How to play, sandbox rules, market pulse", icon: Compass, tone: "emerald" },
  { to: "/equityed", label: "Equitylabz", hint: "The 10-module micro-course", icon: GraduationCap, tone: "teal" },
  { to: "/watchlist", label: "Watchlist", hint: "64 companies + 32 ETFs to investigate", icon: Eye, tone: "sky" },
  { to: "/portfolio", label: "Portfolio", hint: "Your $10,000 practice portfolio", icon: PieChart, tone: "navy" },
  { to: "/radar", label: "ASX Radar", hint: "Price vs. volume quadrants & sectors", icon: RadarQuadrantIcon, tone: "emerald" },
  { to: "/competition", label: "Competition", hint: "Balanced Mastery leaderboard", icon: Trophy, tone: "amber" },
  { to: "/coach", label: "Equity Coach", hint: "Questions, reasoning & your coach setup", icon: MessageCircleQuestion, tone: "teal" },
  { to: "/settings", label: "Settings", hint: "Account, privacy & consent", icon: SlidersHorizontal, tone: "slate" },
];
