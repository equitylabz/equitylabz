export const WATCHLIST_CLOSE = { date: "Thu 3 Dec 2026", level: 9121.6, change: 0.61 } as const;

export const COMPANY_SECTORS = [
  ["Materials", "Miners and producers whose results can be linked to commodity demand and costs."],
  ["Financials", "Banks, insurers and investment businesses that connect saving, borrowing and risk."],
  ["Health Care", "Companies developing or delivering medicines, devices and health services."],
  ["Energy", "Businesses producing and supplying fuels and energy to households and industry."],
  ["Information Technology", "Software, data and technology-infrastructure businesses."],
  ["Consumer Discretionary", "Retail, leisure and other purchases people can more easily delay."],
  ["Consumer Staples", "Food, drinks and everyday household products that people buy repeatedly."],
  ["Industrials", "Transport, logistics, engineering and services that keep economic activity moving."],
] as const;

export const ETF_CATEGORIES = [
  ["Australian Equities", "Broad Australian share-market exposures."],
  ["Global Equities", "Broad international share-market exposures."],
  ["Fixed Income, Bonds & Cash", "Cash and bond funds with different interest-rate and credit risks."],
  ["Property ETF", "Listed property exposures in Australia and overseas."],
  ["Infrastructure", "Companies and assets such as transport, utilities and communications networks."],
  ["Technology & Innovation", "Focused technology themes; these are satellites, not broad core funds."],
  ["Resources & Commodities", "Focused resource-company and commodity exposures."],
  ["Healthcare & Financials (Specialty)", "Focused health-care and financial-sector exposures."],
] as const;

export const CORE_ETF_CODES = ["VAS", "A200", "IOZ", "STW", "VGS", "IVV", "QUAL", "VGAD"] as const;
export function isCoreEtf(code: string) {
  return (CORE_ETF_CODES as readonly string[]).includes(code);
}

type CompanySeed = [
  code: string, name: string, sector: string, description: string, keywords: string,
  price: number, change: number, relativeVolume: number, dividendYield: number | null,
  pe: number | null, low52: number, high52: number,
];

const COMPANIES: CompanySeed[] = [
  ["BHP", "BHP Group", "Materials", "A global miner producing iron ore, copper and other resources.", "mining iron ore copper nickel potash resources", 57.4, 1.45, 1.6, 3.1, 14.2, 42.1, 61.8],
  ["RIO", "Rio Tinto", "Materials", "A global miner with iron ore, aluminium and copper operations.", "mining iron ore aluminium copper resources", 119, -0.6, 1.3, 4.2, 11.8, 98.2, 132.4],
  ["FMG", "Fortescue", "Materials", "An iron-ore producer also investigating green-energy projects.", "mining iron ore green hydrogen resources", 21, 1.9, 1.7, 5.4, 10.6, 14.8, 23.7],
  ["NST", "Northern Star Resources", "Materials", "A gold miner with operations in Australia and North America.", "gold mining resources", 30, 0.8, 1.2, 1.4, 24.5, 18.1, 33.2],
  ["S32", "South32", "Materials", "A diversified producer of aluminium, alumina and other metals.", "mining aluminium alumina manganese resources", 3.5, -1.1, 0.8, 3.6, 16.1, 2.45, 4.12],
  ["MIN", "Mineral Resources", "Materials", "A mining-services and lithium and iron-ore business.", "mining lithium iron ore services resources", 42, -2.1, 1.8, 1.2, null, 27.4, 55.3],
  ["EVN", "Evolution Mining", "Materials", "An Australian gold-mining company with several operating mines.", "gold mining resources", 8.4, 1.15, 1.05, 1.8, 22.4, 5.1, 9.3],
  ["LYC", "Lynas Rare Earths", "Materials", "A producer of rare-earth materials used in magnets and technology.", "rare earths mining neodymium praseodymium resources", 12.6, 2.35, 1.85, null, 38.2, 7.4, 14.9],

  ["CBA", "Commonwealth Bank", "Financials", "Australia's largest retail bank, providing accounts, loans and payments.", "bank banking mortgage lending deposits financial", 158.4, 0.42, 0.8, 3.0, 27.1, 119.2, 169.5],
  ["NAB", "National Australia Bank", "Financials", "A bank serving personal, business and institutional customers.", "bank banking business lending deposits financial", 39, 0.9, 1.2, 4.4, 17.2, 29.1, 42.6],
  ["WBC", "Westpac", "Financials", "A major bank providing consumer and business financial services.", "bank banking mortgage lending deposits financial", 32, -0.4, 0.9, 5.1, 15.8, 25.2, 35.4],
  ["ANZ", "ANZ Group", "Financials", "A banking group serving retail, business and institutional customers.", "bank banking mortgage lending deposits financial", 29, 0.7, 1.1, 5.3, 14.1, 23.4, 32.8],
  ["MQG", "Macquarie Group", "Financials", "A financial group with asset management, banking and infrastructure activities.", "bank investment asset management infrastructure financial", 225, 1.3, 1.4, 2.8, 20.3, 171.5, 248.9],
  ["QBE", "QBE Insurance", "Financials", "An international general insurance and reinsurance business.", "insurance underwriting premiums financial", 19, -0.8, 1.6, 3.5, 13.6, 14.2, 21.1],
  ["SUN", "Suncorp", "Financials", "A general insurer behind several Australian and New Zealand brands.", "insurance underwriting premiums financial", 18, 0.2, 0.7, 4.8, 16.4, 14.1, 20.2],
  ["IAG", "Insurance Australia Group", "Financials", "A general insurer providing motor, home and business cover.", "insurance underwriting premiums financial", 8.1, -0.35, 0.95, 4.1, 17.8, 6.2, 9.05],

  ["CSL", "CSL Limited", "Health Care", "A biotechnology business developing plasma and other therapies.", "biotechnology plasma vaccines health medicine", 239.28, -0.7, 0.7, 1.5, 31.2, 198.4, 278.6],
  ["COH", "Cochlear", "Health Care", "A company making implantable hearing devices and related services.", "hearing implants medical devices health", 290, 0.9, 1.1, 1.4, 44.6, 231.5, 319.8],
  ["RMD", "ResMed", "Health Care", "A maker of sleep-apnoea and respiratory-care devices and software.", "sleep apnoea respiratory medical devices health", 36, -1.2, 1.3, 1.1, 27.4, 28.2, 41.6],
  ["SHL", "Sonic Healthcare", "Health Care", "A provider of pathology, laboratory and imaging services.", "pathology laboratory imaging health services", 29, 0.3, 0.6, 3.8, 19.6, 23.5, 32.1],
  ["RHC", "Ramsay Health Care", "Health Care", "An operator of private hospitals and other health services.", "hospitals surgery health services", 38.5, -0.45, 0.85, 2.4, 22.8, 30.6, 44.2],
  ["PME", "Pro Medicus", "Health Care", "A developer of medical-imaging software used by health providers.", "medical imaging software radiology health technology", 285, 2.1, 1.55, 0.2, 88.4, 195.2, 322.5],
  ["TLX", "Telix Pharmaceuticals", "Health Care", "A biotechnology company developing targeted imaging and therapeutic products.", "biotechnology radiopharmaceutical cancer imaging health", 22.4, 1.75, 1.45, null, null, 14.6, 25.8],
  ["NEU", "Neuren Pharmaceuticals", "Health Care", "A biotechnology company developing treatments for neurological conditions.", "biotechnology neurological medicine health", 18.2, -1.65, 1.7, null, 29.5, 12.4, 21.7],

  ["WDS", "Woodside Energy", "Energy", "An energy producer with oil and liquefied natural gas operations.", "oil lng gas petroleum energy", 26.8, -1.2, 1.5, 6.2, 12.3, 20.4, 31.5],
  ["STO", "Santos", "Energy", "An oil and gas producer with operations in Australia and Asia.", "oil lng gas petroleum energy", 7, -1.5, 1.4, 5.8, 13.1, 5.3, 8.2],
  ["WHC", "Whitehaven Coal", "Energy", "A coal producer supplying export and domestic markets.", "coal mining energy exports", 6, 1.1, 0.8, 7.1, 9.8, 4.5, 7.4],
  ["YAL", "Yancoal Australia", "Energy", "A coal producer with mines in Australia.", "coal mining energy exports", 5.2, 0.65, 1.15, 8.4, 8.2, 3.9, 6.5],
  ["AMP", "Ampol", "Energy", "A fuel refiner, distributor and retailer across Australia and New Zealand.", "petrol fuel refining service stations energy", 31.5, -0.9, 1.25, 4.6, 15.2, 25.1, 36.8],
  ["VEA", "Viva Energy Group", "Energy", "A fuel supplier and convenience retailer operating service stations.", "petrol fuel refining service stations energy", 2.45, 1.4, 1.35, 6.5, 12.9, 1.82, 3.1],
  ["KAR", "Karoon Energy", "Energy", "An oil producer with operations in South America and the United States.", "oil petroleum production energy", 1.65, -1.85, 1.9, null, 8.7, 1.12, 2.05],
  ["BPT", "Beach Energy", "Energy", "An Australian oil and gas exploration and production business.", "oil gas exploration production energy", 1.28, 0.55, 0.75, 3.2, 14.5, 0.91, 1.62],

  ["XRO", "Xero", "Information Technology", "A provider of cloud accounting software for small businesses and advisers.", "software cloud accounting small business technology", 164.2, 2.73, 1.9, null, 62.4, 118.6, 178.9],
  ["WTC", "WiseTech Global", "Information Technology", "A developer of logistics and supply-chain software.", "software logistics supply chain technology", 115, 2.1, 1.7, 0.2, 54.8, 82.3, 132.4],
  ["CPU", "Computershare", "Information Technology", "A provider of share-registry, employee-plan and financial administration services.", "share registry administration financial technology", 31, -0.4, 0.7, 2.7, 21.2, 24.1, 35.6],
  ["TNE", "TechnologyOne", "Information Technology", "A developer of enterprise software for organisations and government.", "software enterprise government technology", 32.8, 1.25, 1.3, 0.8, 48.2, 23.5, 37.4],
  ["NXT", "NEXTDC", "Information Technology", "An operator of data centres used by organisations and cloud providers.", "data centres cloud infrastructure technology", 17.6, -1.15, 1.4, null, null, 12.7, 20.8],
  ["CAR", "CAR Group", "Information Technology", "An operator of online automotive marketplaces.", "online cars marketplace technology advertising", 38.2, 0.85, 0.9, 1.7, 32.1, 29.4, 43.7],
  ["MP1", "Megaport", "Information Technology", "A provider of software-defined network connections between data centres and clouds.", "network cloud data centres technology", 12.1, 2.45, 1.8, null, null, 8.2, 15.4],
  ["APX", "Appen", "Information Technology", "A provider of data services used to train and evaluate artificial intelligence.", "artificial intelligence data training technology", 1.85, -2.4, 2.05, null, null, 1.12, 2.65],

  ["WES", "Wesfarmers", "Consumer Discretionary", "A group owning Bunnings, Kmart and other retail and industrial businesses.", "retail bunnings kmart hardware shopping consumer", 73.4, 0.6, 0.9, 2.8, 28.4, 58.1, 81.2],
  ["ALL", "Aristocrat Leisure", "Consumer Discretionary", "A developer of gaming machines and digital games.", "games gaming entertainment consumer", 64, 1.6, 1.4, 1.2, 25.7, 49.8, 71.3],
  ["JBH", "JB Hi-Fi", "Consumer Discretionary", "A retailer of consumer electronics, appliances and entertainment products.", "retail electronics appliances shopping consumer", 91, -0.9, 0.8, 3.7, 20.5, 68.4, 102.6],
  ["HVN", "Harvey Norman", "Consumer Discretionary", "A retailer and franchisor selling furniture, bedding and electronics.", "retail furniture electronics shopping consumer", 5, 0.4, 0.7, 6.1, 13.9, 3.85, 5.9],
  ["ARB", "ARB Corporation", "Consumer Discretionary", "A designer and distributor of four-wheel-drive accessories.", "4wd accessories automotive retail consumer", 34.5, -1.35, 1.15, 2.5, 18.7, 27.2, 41.6],
  ["BAP", "Bapcor", "Consumer Discretionary", "A distributor of automotive parts and workshop equipment.", "automotive car parts retail trade consumer", 5.15, 1.05, 1.4, 5.6, 14.4, 3.92, 6.35],
  ["DMP", "Domino's Pizza Enterprises", "Consumer Discretionary", "A pizza franchise operator across Australia and international markets.", "pizza restaurants franchise food consumer", 28.4, -2.2, 1.75, 2.9, 22.6, 21.1, 36.2],
  ["PMV", "Premier Investments", "Consumer Discretionary", "An investment company with retail brands and other holdings.", "retail fashion investment shopping consumer", 24.8, 0.75, 0.65, 4.4, 16.8, 19.3, 29.5],

  ["WOW", "Woolworths", "Consumer Staples", "A supermarket group selling food and everyday household goods.", "supermarket grocery food retail staples", 31, -0.5, 1.2, 3.4, 24.2, 27.1, 36.8],
  ["COL", "Coles Group", "Consumer Staples", "A supermarket and liquor retailer serving Australian households.", "supermarket grocery food retail staples", 18, 0.7, 0.9, 3.9, 21.6, 14.2, 20.4],
  ["TWE", "Treasury Wine Estates", "Consumer Staples", "A wine producer and distributor with Australian and international brands.", "wine drinks alcohol consumer staples", 11, -1.3, 1.6, 3.1, 17.3, 8.4, 13.6],
  ["EDV", "Endeavour Group", "Consumer Staples", "An operator of liquor stores and hotels.", "liquor drinks hotels retail consumer staples", 4.25, 0.45, 0.8, 5.2, 16.9, 3.55, 5.1],
  ["A2M", "The a2 Milk Company", "Consumer Staples", "A dairy company marketing milk and infant nutrition products.", "milk dairy infant nutrition consumer staples", 7.65, 1.85, 1.55, 1.5, 20.8, 5.6, 8.9],
  ["BGA", "Bega Group", "Consumer Staples", "A food company producing dairy, spreads and packaged groceries.", "dairy cheese food spreads consumer staples", 5.4, -0.75, 1.1, 2.6, 18.5, 4.2, 6.3],
  ["ING", "Inghams Group", "Consumer Staples", "A poultry producer supplying food retailers and food-service customers.", "poultry chicken food consumer staples", 3.25, 1.1, 1.25, 6.8, 12.4, 2.5, 3.9],
  ["MTS", "Metcash", "Consumer Staples", "A wholesale supplier supporting independent grocery, liquor and hardware stores.", "wholesale grocery liquor hardware retail consumer staples", 3.85, -0.25, 0.7, 6.4, 13.2, 3.1, 4.4],

  ["TCL", "Transurban", "Industrials", "An owner and operator of toll roads in Australia and North America.", "toll roads transport infrastructure industrials", 14, -0.3, 0.9, 4.5, null, 11.8, 15.7],
  ["BXB", "Brambles", "Industrials", "A logistics business supplying reusable pallets and containers.", "logistics pallets supply chain industrials", 20, 0.8, 1.2, 2.4, 23.8, 15.9, 22.6],
  ["QAN", "Qantas Airways", "Industrials", "An airline group providing passenger and freight services.", "airline flights travel freight industrials", 8, 1.2, 1.5, 1.8, 11.5, 5.9, 9.4],
  ["ALQ", "ALS Limited", "Industrials", "A provider of laboratory testing, inspection and certification services.", "testing laboratory inspection industrials", 15.6, -0.85, 1.05, 2.6, 25.1, 12.1, 18.2],
  ["AZJ", "Aurizon", "Industrials", "A rail freight operator transporting bulk commodities and other goods.", "rail freight logistics coal industrials", 3.15, 0.55, 0.75, 6.1, 12.8, 2.55, 3.75],
  ["DOW", "Downer EDI", "Industrials", "A provider of transport, utilities and facilities services.", "engineering transport utilities services industrials", 6.75, 1.65, 1.35, 2.2, 19.4, 4.9, 7.8],
  ["RWC", "Reliance Worldwide", "Industrials", "A manufacturer of plumbing and water-control products.", "plumbing water products manufacturing industrials", 4.85, -1.45, 1.2, 3.6, 17.1, 3.7, 5.8],
  ["MND", "Monadelphous Group", "Industrials", "An engineering company providing construction and maintenance services.", "engineering construction maintenance resources industrials", 13.4, 0.95, 1.1, 4.2, 18.9, 10.2, 15.6],
];

type EtfSeed = [
  category: string, code: string, name: string, fum: string, price: number,
  change: number, relativeVolume: number, holdings: string, goodFor: string,
];
const ETFS: EtfSeed[] = [
  ["Australian Equities", "VAS", "Vanguard Australian Shares Index ETF", "~$27.0B", 102.4, 0.86, 1.2, "BHP, CBA, CSL and other ASX 300 companies", "Learning how one broad Australian fund spreads company exposure."],
  ["Australian Equities", "A200", "Betashares Australia 200 ETF", "~$11.4B", 138, 0.85, 1.1, "Australia's largest 200 listed companies", "Comparing a broad Australian core with individual companies."],
  ["Australian Equities", "IOZ", "iShares Core S&P/ASX 200 ETF", "~$9.8B", 34, 0.86, 1.1, "Companies in the S&P/ASX 200 Index", "Studying index tracking and broad Australian diversification."],
  ["Australian Equities", "STW", "State Street SPDR S&P/ASX 200 ETF", "~$6.6B", 71.5, 0.82, 0.95, "Companies in the S&P/ASX 200 Index", "Comparing funds that track the same broad index."],
  ["Global Equities", "VGS", "Vanguard MSCI Index International Shares ETF", "~$18.6B", 142, 0.6, 1, "Large and mid-sized companies across developed markets", "Adding international developed-market exposure to a classroom core."],
  ["Global Equities", "IVV", "iShares S&P 500 ETF", "~$14.8B", 65, 0.5, 0.9, "Large companies in the US S&P 500 Index", "Learning about broad US exposure and currency risk."],
  ["Global Equities", "QUAL", "VanEck MSCI International Quality ETF", "~$9.1B", 57.2, 0.45, 0.85, "International companies selected using quality factors", "Investigating factor selection within international shares."],
  ["Global Equities", "VGAD", "Vanguard MSCI Index International Shares (Hedged) ETF", "~$7.9B", 112.4, 0.52, 0.9, "Developed-market companies with AUD currency hedging", "Comparing hedged and unhedged international exposure."],
  ["Fixed Income, Bonds & Cash", "AAA", "Betashares Australian High Interest Cash ETF", "~$5.2B", 50.1, 0.02, 0.65, "Cash deposits with Australian banks", "Learning about cash exposure, income and lower—but not zero—risk."],
  ["Fixed Income, Bonds & Cash", "VBND", "Vanguard Global Aggregate Bond Index (Hedged) ETF", "~$5.0B", 47.8, -0.12, 0.8, "Global government and investment-grade bonds", "Exploring bonds, duration and currency hedging."],
  ["Fixed Income, Bonds & Cash", "SUBD", "VanEck Australian Subordinated Debt ETF", "~$4.1B", 26.4, 0.08, 0.75, "Subordinated debt issued by Australian banks", "Comparing credit risk and income with ordinary bonds and shares."],
  ["Fixed Income, Bonds & Cash", "VAF", "Vanguard Australian Fixed Interest Index ETF", "~$4.0B", 45.6, -0.08, 0.7, "Australian government and investment-grade bonds", "Learning how bond prices can respond to interest rates."],
  ["Property ETF", "VAP", "Vanguard Australian Property Securities Index ETF", "~$2.8B", 86.2, -0.35, 0.9, "Australian listed property trusts", "Investigating a focused Australian property satellite."],
  ["Property ETF", "RCAP", "Resolution Capital Global Property Securities Fund (Active ETF)", "~$2.2B", 1.85, 0.25, 0.8, "Actively selected global listed property companies", "Comparing active management with a property index fund."],
  ["Property ETF", "MVA", "VanEck Australian Property ETF", "~$840M", 25.1, -0.42, 0.85, "Australian listed property companies and trusts", "Studying property-sector concentration and interest-rate sensitivity."],
  ["Property ETF", "REIT", "VanEck FTSE International Property (Hedged) ETF", "~$811M", 13.4, 0.18, 0.7, "International listed property with AUD hedging", "Comparing global property exposure with Australian property."],
  ["Infrastructure", "IFRA", "VanEck FTSE Global Infrastructure (Hedged) ETF", "~$2.3B", 28.6, 0.32, 0.85, "Global listed infrastructure companies", "Exploring infrastructure as a focused satellite with currency hedging."],
  ["Infrastructure", "GLIN", "iShares Core FTSE Global Infrastructure (AUD Hedged) ETF", "~$2.1B", 31.2, 0.28, 0.8, "Global infrastructure companies with AUD hedging", "Learning about infrastructure cash flows and concentration."],
  ["Infrastructure", "MICH", "Magellan Infrastructure Fund (Currency Hedged)", "~$580M", 1.62, 0.15, 0.7, "Actively selected global infrastructure companies", "Comparing active infrastructure selection with index tracking."],
  ["Infrastructure", "VBLD", "Vanguard Global Infrastructure Index ETF", "FUM not shown", 72.4, 0.3, 0.75, "Global listed infrastructure companies", "Studying global infrastructure exposure and currency risk."],
  ["Technology & Innovation", "NDQ", "Betashares Nasdaq 100 ETF", "~$9.0B", 48, 1.8, 1.4, "Large non-financial companies listed on Nasdaq", "Learning about concentrated technology and growth exposure."],
  ["Technology & Innovation", "HACK", "Betashares Global Cybersecurity ETF", "~$1.7B", 13.8, 1.25, 1.35, "Global cybersecurity companies", "Investigating a narrow cybersecurity theme and its concentration."],
  ["Technology & Innovation", "ASIA", "Betashares Asia Technology Tigers ETF", "~$1.2B", 10.4, -0.75, 1.2, "Asian technology and online-platform companies", "Comparing regional and technology concentration."],
  ["Technology & Innovation", "ATEC", "Betashares S&P/ASX Australian Technology ETF", "FUM not shown", 24.6, 1.45, 1.3, "Australian listed technology companies", "Studying a focused local technology satellite."],
  ["Resources & Commodities", "GOLD", "Global X Physical Gold Structured", "~$5.4B", 52.8, 0.95, 1.25, "Physical gold bullion", "Learning how a commodity differs from a company or bond."],
  ["Resources & Commodities", "QAU", "Betashares Gold Bullion Currency Hedged ETF", "~$1.1B", 31.6, 0.72, 1.05, "Physical gold with AUD currency hedging", "Separating gold-price movement from currency movement."],
  ["Resources & Commodities", "MVR", "VanEck Australian Resources ETF", "~$783M", 42.5, 1.15, 1.3, "Australian listed resource companies", "Investigating resource-sector concentration as a satellite."],
  ["Resources & Commodities", "QRE", "Betashares Australian Resources Sector ETF", "~$534M", 8.4, 1.05, 1.15, "Australian resource-sector companies", "Comparing a resources fund with one mining company."],
  ["Healthcare & Financials (Specialty)", "IXJ", "iShares Global Healthcare ETF", "~$1.7B", 142.5, -0.25, 0.85, "Global pharmaceutical, biotechnology and health-care companies", "Exploring global health care as a focused satellite."],
  ["Healthcare & Financials (Specialty)", "MVB", "VanEck Australian Banks ETF", "~$305M", 36.8, 0.48, 1.05, "Australian banks and financial companies", "Comparing a bank-sector fund with owning one bank."],
  ["Healthcare & Financials (Specialty)", "DRUG", "Betashares Global Healthcare ETF (Currency Hedged)", "~$190M", 12.2, -0.18, 0.8, "Global health-care companies with AUD hedging", "Learning how sector and currency choices interact."],
  ["Healthcare & Financials (Specialty)", "QFN", "Betashares Australian Financials Sector ETF", "~$132M", 15.6, 0.55, 1, "Australian financial-sector companies", "Studying financial-sector concentration and fund overlap."],
  ["Australian Equities", "VHY", "Vanguard Australian Shares High Yield ETF", "FUM not shown", 85.63, 0.42, 0.9, "Higher-dividend Australian companies", "Comparing dividend-focused selection with a broad index."],
  ["Australian Equities", "MVW", "VanEck Australian Equal Weight ETF", "FUM not shown", 40.27, 0.35, 0.85, "Australian companies held in equal weights", "Learning how equal weighting changes concentration."],
  ["Australian Equities", "VLC", "Vanguard MSCI Australian Large Companies Index ETF", "FUM not shown", 89.81, 0.6, 0.8, "The largest Australian listed companies", "Studying how large-company funds concentrate in banks and miners."],
  ["Australian Equities", "EX20", "Betashares Australian Ex-20 Portfolio Diversifier ETF", "FUM not shown", 22.63, 0.28, 0.95, "Australian companies outside the 20 largest", "Comparing mid-sized companies with the market's biggest names."],
  ["Global Equities", "IWLD", "iShares Core MSCI World ex Australia ESG ETF", "FUM not shown", 69.56, 0.48, 0.85, "Developed-market companies screened with ESG rules", "Investigating how screening rules change a global fund."],
  ["Global Equities", "VTS", "Vanguard US Total Market Shares Index ETF", "FUM not shown", 533.42, 0.55, 0.8, "Large, mid and small US companies", "Comparing total-market and S&P 500 exposure."],
  ["Global Equities", "VEU", "Vanguard All-World ex-US Shares Index ETF", "FUM not shown", 117.18, 0.3, 0.75, "Companies in developed and emerging markets outside the US", "Learning about regional spread beyond the US."],
  ["Global Equities", "IHVV", "iShares S&P 500 AUD Hedged ETF", "FUM not shown", 61.46, 0.52, 0.9, "Large US companies with AUD currency hedging", "Separating US share movement from currency movement."],
  ["Fixed Income, Bonds & Cash", "IAF", "iShares Core Composite Bond ETF", "FUM not shown", 103.14, -0.06, 0.7, "Australian government and corporate bonds", "Comparing a composite bond fund with a government-only fund."],
  ["Fixed Income, Bonds & Cash", "BILL", "iShares Core Cash ETF", "FUM not shown", 100.48, 0.01, 0.6, "Short-term money-market and cash investments", "Learning how a cash fund behaves compared with bonds."],
  ["Fixed Income, Bonds & Cash", "QPON", "Betashares Australian Bank Senior Floating Rate Bond ETF", "FUM not shown", 26.24, 0.03, 0.65, "Senior floating-rate bonds issued by Australian banks", "Exploring how floating rates change interest-rate sensitivity."],
  ["Fixed Income, Bonds & Cash", "VGB", "Vanguard Australian Government Bond Index ETF", "FUM not shown", 46.89, -0.1, 0.7, "Australian federal and state government bonds", "Studying government bonds and duration."],
  ["Property ETF", "SLF", "State Street SPDR S&P/ASX 200 Listed Property ETF", "FUM not shown", 11.89, -0.3, 0.85, "Australian listed property trusts in the ASX 200", "Comparing two Australian property index funds."],
  ["Property ETF", "DJRE", "State Street SPDR Dow Jones Global Real Estate ETF", "FUM not shown", 23.47, 0.2, 0.75, "Listed real estate companies around the world", "Comparing global and Australian property exposure."],
  ["Property ETF", "GLPR", "iShares Core FTSE Global Property ex Australia (AUD Hedged) ETF", "FUM not shown", 27.66, 0.15, 0.7, "International listed property with AUD hedging", "Learning how hedging affects a global property fund."],
  ["Property ETF", "RINC", "Betashares Martin Currie Real Income Fund (Managed Fund)", "FUM not shown", 8.89, -0.12, 0.8, "Actively selected Australian property, infrastructure and utility companies", "Comparing an active real-assets fund with an index fund."],
  ["Infrastructure", "TOLL", "Betashares FTSE Global Infrastructure Shares Currency Hedged ETF", "FUM not shown", 27.25, 0.26, 0.8, "Global infrastructure companies with AUD hedging", "Comparing index providers that track infrastructure."],
  ["Infrastructure", "CLNE", "VanEck Global Clean Energy ETF", "FUM not shown", 7.79, 0.85, 1.25, "Global clean-energy producers and equipment makers", "Investigating energy-transition infrastructure as a narrow theme."],
  ["Infrastructure", "ACDC", "Global X Battery Tech & Lithium ETF", "FUM not shown", 92.59, 1.1, 1.3, "Battery technology and lithium companies", "Studying energy-storage supply chains and theme concentration."],
  ["Infrastructure", "ATOM", "Global X Uranium ETF", "FUM not shown", 14.35, 1.35, 1.4, "Companies involved in uranium and nuclear energy", "Exploring how a fuel source links to power infrastructure."],
  ["Technology & Innovation", "ROBO", "Global X ROBO Global Robotics & Automation ETF", "FUM not shown", 81.22, 1.05, 1.15, "Robotics, automation and AI companies worldwide", "Investigating a broad automation theme."],
  ["Technology & Innovation", "SEMI", "Global X Semiconductor ETF", "FUM not shown", 28.68, 1.6, 1.4, "Global semiconductor designers and manufacturers", "Learning how a chip-industry fund concentrates risk."],
  ["Technology & Innovation", "CRYP", "Betashares Crypto Innovators ETF", "FUM not shown", 4.97, 2.4, 1.6, "Companies in the crypto-asset economy", "Studying a highly volatile theme and why position size matters."],
  ["Technology & Innovation", "ERTH", "Betashares Climate Change Innovation ETF", "FUM not shown", 9.74, 0.7, 1.05, "Companies developing climate-change solutions", "Comparing innovation themes with broad technology funds."],
  ["Resources & Commodities", "OOO", "Betashares Crude Oil Index Currency Hedged Complex ETF", "FUM not shown", 8.99, -0.9, 1.2, "Crude oil futures with AUD hedging", "Learning how commodity futures differ from owning companies."],
  ["Resources & Commodities", "GDX", "VanEck Gold Miners ETF", "FUM not shown", 103.1, 1.2, 1.3, "Global gold-mining companies", "Comparing gold miners with physical gold."],
  ["Resources & Commodities", "URNM", "Betashares Global Uranium ETF", "FUM not shown", 7.28, 1.5, 1.45, "Global uranium miners and suppliers", "Investigating a narrow commodity theme."],
  ["Resources & Commodities", "MNRS", "Betashares Global Gold Miners Currency Hedged ETF", "FUM not shown", 12.87, 1.05, 1.2, "Global gold miners with AUD hedging", "Separating gold-miner moves from currency moves."],
  ["Healthcare & Financials (Specialty)", "HLTH", "VanEck Global Healthcare Leaders ETF", "FUM not shown", 13.52, -0.2, 0.85, "Global health-care companies in equal weights", "Comparing equal-weight and market-weight health-care funds."],
  ["Healthcare & Financials (Specialty)", "CURE", "Global X S&P Biotech ETF", "FUM not shown", 82.16, 0.9, 1.25, "US biotechnology companies", "Studying the higher volatility of biotechnology."],
  ["Healthcare & Financials (Specialty)", "BNKS", "Betashares Global Banks Currency Hedged ETF", "FUM not shown", 12.4, 0.45, 1, "Large banks around the world with AUD hedging", "Comparing global banks with Australian banks."],
  ["Healthcare & Financials (Specialty)", "BANK", "Global X Australian Bank Credit ETF", "FUM not shown", 9.89, 0.04, 0.7, "Bonds and hybrids issued by Australian banks", "Learning how bank credit differs from bank shares."],
];

export type WatchlistItem = {
  code: string;
  name: string;
  sector: string;
  kind: "company" | "etf";
  etf: boolean;
  description: string;
  keywords: string;
  price: number;
  change: number;
  relativeVolume: number;
  marketCapBn: number | null;
  volumeShares: number;
  dividendYield: number | null;
  pe: number | null;
  low52: number;
  high52: number;
  fum: string | null;
  fee: string | null;
  topHoldings: string | null;
  goodFor: string | null;
  core: boolean;
};

export const WATCHLIST_ITEMS: WatchlistItem[] = [
  ...COMPANIES.map((seed, index): WatchlistItem => {
    const [code, name, sector, description, keywords, price, change, relativeVolume, dividendYield, pe, low52, high52] = seed;
    return {
      code, name, sector, kind: "company", etf: false, description, keywords,
      price, change, relativeVolume,
      marketCapBn: Number((price * (75 + ((index * 47) % 680)) / 1000).toFixed(1)),
      volumeShares: Math.round((480000 + index * 91357) * relativeVolume),
      dividendYield, pe, low52, high52, fum: null, fee: null, topHoldings: null, goodFor: null, core: false,
    };
  }),
  ...ETFS.map((seed, index): WatchlistItem => {
    const [sector, code, name, fum, price, change, relativeVolume, topHoldings, goodFor] = seed;
    return {
      code, name, sector, kind: "etf", etf: true,
      description: `Tracks or holds ${topHoldings.toLowerCase()}.`, keywords: `${sector} ${topHoldings} etf fund`,
      price, change, relativeVolume, marketCapBn: null,
      volumeShares: Math.round((95000 + index * 28711) * relativeVolume),
      dividendYield: null, pe: null,
      low52: Number((price * 0.78).toFixed(2)), high52: Number((price * 1.16).toFixed(2)),
      fum, fee: null, topHoldings, goodFor, core: isCoreEtf(code),
    };
  }),
];

export const WATCHLIST_COMPANIES = WATCHLIST_ITEMS.filter((item) => !item.etf);
export const WATCHLIST_ETFS = WATCHLIST_ITEMS.filter((item) => item.etf);

export type WatchlistFilters = {
  movers: boolean;
  volume: boolean;
  dividends: boolean;
  etfsOnly: boolean;
  saved: boolean;
};
export const EMPTY_WATCHLIST_FILTERS: WatchlistFilters = { movers: false, volume: false, dividends: false, etfsOnly: false, saved: false };

export type WatchlistQuote = { price: number; change: number; relativeVolume: number; volumeShares: number };
export function matchesWatchlist(
  item: WatchlistItem,
  quote: WatchlistQuote,
  search: string,
  filters: WatchlistFilters,
  watchlist: string[],
) {
  const haystack = `${item.code} ${item.name} ${item.sector} ${item.description} ${item.keywords}`.toLowerCase();
  if (!haystack.includes(search.trim().toLowerCase())) return false;
  if (filters.movers && Math.abs(quote.change) < 1) return false;
  if (filters.volume && quote.relativeVolume < 1.2) return false;
  if (filters.dividends && !(item.dividendYield && item.dividendYield > 0)) return false;
  if (filters.etfsOnly && !item.etf) return false;
  if (filters.saved && !watchlist.includes(item.code)) return false;
  return true;
}

export type WatchlistRange = "week" | "month" | "year";
export const WATCHLIST_RANGE_DAYS: Record<WatchlistRange, number> = { week: 7, month: 30, year: 52 };
export function watchlistHistory(item: WatchlistItem, range: WatchlistRange, endPrice = item.price) {
  const count = WATCHLIST_RANGE_DAYS[range];
  const seed = [...item.code].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return Array.from({ length: count }, (_, index) => {
    const progress = index / (count - 1);
    const wave = Math.sin(index * 0.61 + seed) * 0.022 + Math.cos(index * 0.19 + seed) * 0.013;
    const start = endPrice / (1 + item.change / 100) * (1 - ((seed % 9) - 4) / 100);
    return {
      label: range === "year" ? `W${index + 1}` : `${index + 1}`,
      price: Number(((start + (endPrice - start) * progress) * (1 + wave * Math.sin(Math.PI * progress))).toFixed(2)),
    };
  });
}

export function rangePosition(price: number, low: number, high: number) {
  return Math.max(0, Math.min(100, ((price - low) / Math.max(0.01, high - low)) * 100));
}

export function watchlistAmountError(item: WatchlistItem, amount: number, cash: number) {
  if (!Number.isFinite(amount) || amount <= 0) return "Enter an amount greater than $0.";
  if (!item.etf && amount > 2000 + 0.001) return "This company order is over the $2,000 single-company cap. Reduce the amount to $2,000 or less; the 20% portfolio test is checked too.";
  if (amount > cash + 0.001) return "This amount is above your available virtual cash.";
  return null;
}

export function watchlistLearningTip(item: WatchlistItem, quote: WatchlistQuote) {
  const position = rangePosition(quote.price, item.low52, item.high52);
  const activity = quote.relativeVolume >= 1.2 ? "above its sample activity baseline" : "not unusually active against its sample baseline";
  const specifics = item.etf
    ? `${item.core ? "It counts as a broad core ETF" : "It is a focused satellite and does not count toward the core target"}; FUM ${item.fum ?? "not shown"}, ${item.fee ?? "fee not shown"}.`
    : `Market cap is a sample $${item.marketCapBn?.toFixed(1)}B; dividend yield ${item.dividendYield === null ? "is not shown" : `${item.dividendYield.toFixed(1)}%`} and P/E ${item.pe === null ? "is not applicable or not shown" : item.pe.toFixed(1)}. The $2,000 order cap applies.`;
  return `${item.code} moved ${quote.change >= 0 ? "+" : ""}${quote.change.toFixed(2)}% and is ${activity}. Its price sits ${position.toFixed(0)}% of the way from its 52-week low to high. ${specifics} What evidence would support your thesis—and what would make you change it?`;
}
