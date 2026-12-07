import { Button } from "@/components/ui/button";
import type { DemoView } from "./DemoProvider";
import { ThemeToggle } from "./ThemeToggle";

export function ComplianceBar({ view, onViewChange }: { view?: DemoView; onViewChange?: (view: DemoView) => void }) {
  return (
    <div className="relative bg-primary-deep px-12 py-2 text-center text-[11px] font-medium text-home-on-navy">
      <ThemeToggle className="absolute right-2 top-2 size-8" />
      <p>General information only, not financial advice • End-of-day educational data • ST4S privacy review: coming soon • ASIC alignment review: coming soon • University recognition: unconfirmed</p>
      {onViewChange ? <div className="mx-auto mt-2 flex w-fit max-w-full flex-wrap items-center justify-center gap-1 rounded-md bg-card p-1 text-foreground" role="group" aria-label="Demo view"><span className="px-2 text-xs">Demo View:</span>{([{ value: "student", label: "Student" }, { value: "teacher", label: "Teacherboard" }, { value: "parent", label: "Parent Companion" }] as const).map((item) => <Button key={item.value} size="sm" variant={view === item.value ? "default" : "ghost"} aria-pressed={view === item.value} onClick={() => onViewChange(item.value)}>{item.label}</Button>)}</div> : null}
    </div>
  );
}
