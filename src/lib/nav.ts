import { Rocket, GraduationCap, Eye, Wallet, Radar, Trophy, Settings, type LucideIcon } from "lucide-react";

export type NavItem = {
  to: "/dashboard" | "/equityed" | "/watchlist" | "/portfolio" | "/radar" | "/competition" | "/settings";
  label: string;
  hint: string;
  icon: LucideIcon;
};

export const NAV: NavItem[] = [
  { to: "/dashboard", label: "Get Started", hint: "How to play, sandbox rules, market pulse", icon: Rocket },
  { to: "/equityed", label: "Equitylabz", hint: "The 10-module micro-course", icon: GraduationCap },
  { to: "/watchlist", label: "Watchlist", hint: "ASX 100 & core ETFs you're tracking", icon: Eye },
  { to: "/portfolio", label: "Portfolio", hint: "Your $10,000 practice portfolio", icon: Wallet },
  { to: "/radar", label: "ASX Radar", hint: "Price vs. volume quadrants & sectors", icon: Radar },
  { to: "/competition", label: "Competition", hint: "Balanced Mastery leaderboard", icon: Trophy },
  { to: "/settings", label: "Settings", hint: "Account, privacy & consent", icon: Settings },
];
