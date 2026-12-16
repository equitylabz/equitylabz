import overview from "@/assets/portfolio-icons/overview.webp.asset.json";
import performance from "@/assets/portfolio-icons/performance.webp.asset.json";
import holdings from "@/assets/portfolio-icons/holdings.webp.asset.json";
import health from "@/assets/portfolio-icons/health.webp.asset.json";
import activity from "@/assets/portfolio-icons/activity.webp.asset.json";
import order from "@/assets/portfolio-icons/order.webp.asset.json";
import { WATCHLIST_ICONS } from "./watchlist-icons";

export const PORTFOLIO_ICONS = {
  overview: overview.url,
  performance: performance.url,
  holdings: holdings.url,
  health: health.url,
  activity: activity.url,
  order: order.url,
  profiles: WATCHLIST_ICONS["discover"]!,
  rules: WATCHLIST_ICONS["rules"]!,
} as const;

export type PortfolioIconName = keyof typeof PORTFOLIO_ICONS;
