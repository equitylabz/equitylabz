import { Home, Compass, GraduationCap, Eye, PieChart, Trophy, SlidersHorizontal, School, type LucideIcon } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { RadarQuadrantIcon } from "@/components/app/BrandIcons";

export type NavTone = "emerald" | "teal" | "sky" | "navy" | "amber" | "slate";

export type NavItem = {
  to: "/home" | "/dashboard" | "/equityed" | "/watchlist" | "/portfolio" | "/radar" | "/competition" | "/settings" | "/admin" | "/teacherboard";
  label: string;
  hint: string;
  icon: LucideIcon | ComponentType<SVGProps<SVGSVGElement>>;
  tone: NavTone;
};

export const NAV: NavItem[] = [
  { to: "/home", label: "Home", hint: "Your floor, next task and the latest close", icon: Home, tone: "emerald" },
  { to: "/admin", label: "Administration", hint: "Teacher requests and access decisions", icon: School, tone: "amber" },
  { to: "/dashboard", label: "Get Started", hint: "How to play, sandbox rules, market pulse", icon: Compass, tone: "emerald" },
  { to: "/teacherboard", label: "Teacherboard", hint: "Class progress, students & lessons", icon: School, tone: "amber" },
  { to: "/equityed", label: "Equity Literacy", hint: "The 10-module micro-course", icon: GraduationCap, tone: "teal" },
  { to: "/watchlist", label: "Watchlist", hint: "64 companies + 64 ETFs to investigate", icon: Eye, tone: "sky" },
  { to: "/portfolio", label: "Portfolio", hint: "Your $10,000 practice portfolio", icon: PieChart, tone: "navy" },
  { to: "/radar", label: "ASX Radar", hint: "Price vs. volume quadrants & sectors", icon: RadarQuadrantIcon, tone: "emerald" },
  { to: "/competition", label: "Competition", hint: "Balanced Mastery leaderboard", icon: Trophy, tone: "amber" },
  { to: "/settings", label: "Settings", hint: "Account, privacy & consent", icon: SlidersHorizontal, tone: "slate" },
];
