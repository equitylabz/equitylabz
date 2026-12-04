import logoAsset from "@/assets/equitylabz-logo-radar.png.asset.json";

export function BrandMark({ size = 64 }: { size?: number }) {
  return (
    <img
      src={logoAsset.url}
      alt="Equitylabz logo"
      width={size}
      height={size}
      className="shrink-0 rounded-full object-contain"
    />
  );
}
