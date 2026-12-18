import { RADAR_INSTRUMENTS, quote, sampleVolume } from "./demo-market";
import { radarQuote, pointHistory, type RadarPoint } from "./demo-radar";
import { WATCHLIST_ETFS, WATCHLIST_ITEMS } from "./watchlist-data";

/** Resolve review-card navigation without tying it to feed arrival or device state. */
export function tickerRadarContext(code: string, day: number) {
  const ticker = code.trim().toUpperCase();
  const item = WATCHLIST_ITEMS.find((item) => item.code === ticker);
  const sector = item?.sector ?? viewQuote(ticker, day)?.sector;
  return sector ? { ticker, sector, radarMode: item?.etf ? "etfs" : "sectors" } : undefined;
}

// Presentation-only universe: these figures are fictional, not market-cap research.
// Additional company examples never expand the simulator's tradable universe.
export const RADAR_SECTORS = [
  "Financials",
  "Materials",
  "Health Care",
  "Information Technology",
  "Energy",
  "Mining",
  "Industrials",
  "Real Estate",
] as const;
const additional: Record<string, string> = {
  Financials:
    "ASX:ASX Limited|IAG:Insurance Australia Group|HUB:HUB24|SOL:Washington H. Soul Pattinson|MFG:Magellan Financial Group|AMP:AMP Limited|PNI:Pinnacle Investment Management|PPT:Perpetual|CGF:Challenger|BOQ:Bank of Queensland|BEN:Bendigo and Adelaide Bank|JDO:Judo Capital|NWL:Netwealth|GQG:GQG Partners",
  Materials:
    "NEM:Newmont|EVN:Evolution Mining|LYC:Lynas Rare Earths|PLS:Pilbara Minerals|IGO:IGO Limited|ILU:Iluka Resources|CIA:Champion Iron|CHN:Chalice Mining|SFR:Sandfire Resources|RRL:Regis Resources|PRU:Perseus Mining|WAF:West African Resources|SPR:Spartan Resources|RMS:Ramelius Resources",
  "Health Care":
    "RHC:Ramsay Health Care|FPH:Fisher & Paykel Healthcare|EBO:EBOS Group|PME:Pro Medicus|TLX:Telix Pharmaceuticals|ANN:Ansell|SIG:Sigma Healthcare|CUV:Clinuvel Pharmaceuticals|NAN:Nanosonics|PNV:PolyNovo|BOT:Botanix Pharmaceuticals|IMU:Imugene|NEU:Neuren Pharmaceuticals|MSB:Mesoblast|HLS:Healius|ACL:Australian Clinical Labs",
  "Information Technology":
    "TNE:TechnologyOne|360:Life360|NXT:NEXTDC|DTL:Data#3|3DP:Pointerra|MP1:Megaport|DDR:Dicker Data|SLC:Superloop|MAQ:Macquarie Technology|BRN:BrainChip|APX:Appen|FCL:FINEOS|CAT:Catapult Group|WBT:Weebit Nano|BVS:Bravura Solutions|RUL:RPMGlobal|HSN:Hansen Technologies",
  Energy:
    "YAL:Yancoal Australia|NHC:New Hope Corporation|BPT:Beach Energy|KAR:Karoon Energy|DYL:Deep Yellow|PDN:Paladin Energy|BOE:Boss Energy|EL8:Elevate Uranium|LOT:Lotus Resources|DUG:DUG Technology|AGE:Alligator Energy|BMN:Bannerman Energy|PEN:Peninsula Energy|TOU:Tlou Energy|COE:Cooper Energy|HZN:Horizon Oil|STX:Strike Energy",
  Mining:
    "AUC:Ausgold|BCN:Beacon Minerals|BCI:BCI Minerals|BGL:Bellevue Gold|CMM:Capricorn Metals|DVP:Develop Global|EMR:Emerald Resources|GMD:Genesis Minerals|MEK:Meeka Metals|OBM:Ora Banda Mining|A1M:AIC Mines|AMI:Aurelia Metals|VAU:Vault Minerals|WGX:Westgold Resources|WC8:Wildcat Resources|LTR:Liontown Resources|CXO:Core Lithium|AVL:Australian Vanadium|PMT:Patriot Battery Metals|DRE:Dreadnought Resources",
  Industrials:
    "QUB:Qube Holdings|AZJ:Aurizon Holdings|ALX:Atlas Arteria|AIA:Auckland Airport|DOW:Downer EDI|WOR:Worley|SVW:Seven Group Holdings|ANG:Austin Engineering|ORI:Orica|REH:Reece|CWY:Cleanaway Waste Management|BKW:Brickworks|ASB:Austal|GWA:GWA Group|BSA:BSA Limited|MND:Monadelphous|NRW:NRW Holdings",
  "Real Estate":
    "DXS:Dexus|VCX:Vicinity Centres|MGR:Mirvac Group|GPT:GPT Group|CHC:Charter Hall Group|CLW:Charter Hall Long WALE|CQR:Charter Hall Retail|CIP:Centuria Industrial|CNI:Centuria Capital|GOZ:Growthpoint Properties|BWP:BWP Trust|NSR:National Storage REIT|HDN:HomeCo Daily Needs|HMC:HMC Capital|INA:Ingenia Communities|ARF:Arena REIT|RFF:Rural Funds Group",
};
export type ViewPoint = RadarPoint & { sampleCapBn: number };
const catalog = RADAR_SECTORS.flatMap((sector, sectorIndex) => {
  const existing = RADAR_INSTRUMENTS.filter((p) => !p.etf && p.sector === sector);
  const extras = (additional[sector] ?? "")
    .split("|")
    .filter(Boolean)
    .map((entry) => {
      const [code = "", name = "Classroom company"] = entry.split(":");
      return { code, name, sector };
    })
    .filter((item) => !existing.some((existingItem) => existingItem.code === item.code));
  return [...existing, ...extras].slice(0, 20).map((p, rank) => ({
    code: p.code,
    name: p.name,
    sector,
    sectorIndex,
    rank,
    sampleCapBn: Number(((200 - sectorIndex * 15) / (rank + 1)).toFixed(2)),
  }));
});
export function viewQuote(code: string, day: number): ViewPoint | undefined {
  const item = catalog.find((p) => p.code === code);
  const original = radarQuote(code, day);
  if (original) return { ...original, sampleCapBn: item?.sampleCapBn ?? 0 };
  if (!item) {
    const instrument = quote(code, day);
    const volume = sampleVolume(code, day);
    if (!instrument || !volume) return undefined;
    return {
      ...instrument,
      ...volume,
      day,
      tradedValue: instrument.price * volume.shares,
      sampleCapBn: 0,
    };
  }
  const seed = item.rank * 7 + item.sectorIndex * 13;
  const price = Number(((8 + seed * 0.83) * (1 + Math.sin(day * 0.31 + seed) * 0.03)).toFixed(2));
  const change = Number((Math.sin(seed + day * 1.7) * 2.9).toFixed(2));
  const volume = Number((0.45 + (Math.cos(seed * 0.7 + day * 1.3) + 1) * 0.8).toFixed(2));
  const averageShares = 450000 + seed * 31000;
  const shares = Math.round(averageShares * volume);
  return {
    ...item,
    day,
    price,
    change,
    volume,
    averageShares,
    shares,
    tradedValue: price * shares,
  };
}
export function viewUniverse(day: number) {
  return catalog.flatMap((p) => {
    const q = viewQuote(p.code, day);
    return q ? [q] : [];
  });
}
export function viewTop40(day: number) {
  return viewUniverse(day)
    .sort((a, b) => b.sampleCapBn - a.sampleCapBn || a.code.localeCompare(b.code))
    .slice(0, 40);
}
export function viewSector(sector: string, day: number) {
  return viewUniverse(day)
    .filter((p) => p.sector === sector)
    .sort((a, b) => b.sampleCapBn - a.sampleCapBn)
    .slice(0, 20);
}
// ETF categories reuse the tradable Watchlist catalog, not company-sector baskets.
export function viewEtfs(category: string, day: number) {
  return WATCHLIST_ETFS.filter((item) => item.sector === category).flatMap((item) => {
    const point = viewQuote(item.code, day);
    return point ? [point] : [];
  });
}
export function viewHistory(point: RadarPoint, count: number) {
  if (radarQuote(point.code, point.day)) return pointHistory(point, count);
  return Array.from({ length: count }, (_, i) =>
    viewQuote(point.code, point.day - count + 1 + i),
  ).filter((p): p is ViewPoint => p !== undefined);
}
export const QUADRANT_STYLE = [
  {
    key: "expansion",
    name: "High-Conviction Expansion",
    description: "Rising price · above-usual volume",
    question:
      "What evidence explains the stronger participation? Higher activity does not promise a continued rise.",
  },
  {
    key: "drift",
    name: "Steady Uptrend",
    description: "Rising price · below-usual volume",
    question:
      "Is the move broadly supported? Compare recent closes, disclosures and the sector before drawing a conclusion.",
  },
  {
    key: "consolidation",
    name: "Orderly Consolidation",
    description: "Falling price · below-usual volume",
    question:
      "Is this a pause or a broader decline? Lower activity alone does not establish a stable price floor.",
  },
  {
    key: "pressure",
    name: "Heavy Selling Pressure",
    description: "Falling price · above-usual volume",
    question:
      "What company or market evidence explains the decline? Activity cannot reveal each trader’s motives.",
  },
] as const;
export function quadrantIndex(p: Pick<RadarPoint, "change" | "volume">) {
  return p.change >= 0 ? (p.volume >= 1 ? 0 : 1) : p.volume < 1 ? 2 : 3;
}
export function momentumGroups(points: RadarPoint[]) {
  return QUADRANT_STYLE.map((style, index) => {
    const stocks = points
      .filter((p) => quadrantIndex(p) === index)
      .sort((a, b) => b.volume - a.volume || a.code.localeCompare(b.code));
    const sectorCounts = stocks.reduce<Record<string, number>>((acc, p) => {
      acc[p.sector] = (acc[p.sector] ?? 0) + 1;
      return acc;
    }, {});
    return {
      ...style,
      stocks,
      count: stocks.length,
      percentage: points.length ? (stocks.length / points.length) * 100 : 0,
      averageVolume: stocks.length
        ? stocks.reduce((sum, p) => sum + p.volume, 0) / stocks.length
        : 0,
      sectors: Object.entries(sectorCounts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    };
  });
}
