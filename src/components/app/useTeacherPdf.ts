import { useEffect, useState } from "react";
import type { TeacherReport } from "@/lib/teacherboard-pdf";
/** Prepare before the click to preserve mobile download activation. */
export function useTeacherPdf(report: TeacherReport, locked: boolean) {
  const key = JSON.stringify(report);
  const [result, setResult] = useState<{ key: string; blob?: Blob; error?: boolean }>();
  useEffect(() => {
    if (locked) return;
    let active = true;
    void import("@/lib/teacherboard-pdf").then(async ({ reportLogo, buildTeacherPdf }) => {
      const blob = await buildTeacherPdf(JSON.parse(key) as TeacherReport, await reportLogo());
      if (active) setResult({ key, blob });
    }).catch(() => { if (active) setResult({ key, error: true }); });
    return () => { active = false; };
  }, [key, locked]);
  return result?.key === key && !locked ? result : undefined;
}
