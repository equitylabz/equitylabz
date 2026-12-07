import type { ReactNode } from "react";
import { ComplianceBar } from "./ComplianceBar";
import { BrandMark } from "./BrandMark";

export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <ComplianceBar />
      <main className="mx-auto flex max-w-md flex-col gap-6 px-4 py-10">
        <div className="flex items-center gap-3">
          <BrandMark size={88} />
          <div>
            <p className="font-display text-xl font-bold text-foreground">Equity<span className="text-brand-labz">labz</span></p>
            <p className="text-xs text-muted-foreground">Financial literacy for Australian high schools</p>
          </div>
        </div>
        <div className="rounded-3xl border bg-card-strong p-6 shadow-card backdrop-blur-xl">
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
          <div className="mt-5">{children}</div>
        </div>
      </main>
    </div>
  );
}
