import { Link } from "@tanstack/react-router";
import tower from "@/assets/tower-icons/tower-7f-b.webp.asset.json";
import finance from "@/assets/header/finance-cluster.png.asset.json";
import { BrandMark } from "./BrandMark";

export function IdentityBanner() {
  return (
    <section aria-label="Equitylabz financial literacy simulation" className="identity-banner">
      <Link to="/dashboard" aria-label="Equitylabz home" className="identity-banner-logo">
        <BrandMark size={154} />
      </Link>
      <div className="identity-banner-copy">
        <p className="identity-banner-title">Financial Literacy <span>Simulation</span></p>
        <p className="identity-banner-subtitle"><span className="identity-banner-for">for
          <svg viewBox="0 0 60 8" aria-hidden="true"><path d="M1 5 Q15 0 30 4 T59 2" /></svg>
        </span> High Schools</p>
      </div>
      <div className="identity-banner-scene" aria-hidden="true">
        <img src={tower.url} alt="" width={560} height={1204} fetchPriority="high" className="identity-banner-tower" />
        <img src={finance.url} alt="" width={1024} height={1024} className="identity-banner-finance" />
      </div>
    </section>
  );
}