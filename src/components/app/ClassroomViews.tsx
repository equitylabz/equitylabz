import { EducationTeacherboard, EducationParentCompanion } from "./EducationViews";

const ROSTER = [
  {
    handle: "River07",
    reflection:
      "The sector rose too, so I cannot attribute the whole move to company news. I would compare several closes before revising my explanation.",
    mastery: 89,
    diversification: 84,
    riskReturn: 72,
    thesis:
      "BHP rose with above-average volume; I will compare the move with the Materials sector before reviewing my hypothesis.",
  },
  {
    handle: "Banksia12",
    reflection:
      "The price move was not matched by usual volume. My initial thesis needs more disclosure evidence, not a stronger prediction.",
    mastery: 78,
    diversification: 91,
    riskReturn: 65,
    thesis:
      "CBA drifted higher on lower volume; I will check whether the Financials sector shows the same pattern.",
  },
  {
    handle: "Coral21",
    reflection:
      "A quieter decline did not establish a price floor. I would check earnings and broader health-care conditions.",
    mastery: 67,
    diversification: 76,
    riskReturn: 70,
    thesis:
      "CSL fell on lower volume; I will examine company disclosures before deciding whether my explanation holds.",
  },
];
export const balancedScore = (riskReturn: number, diversification: number, mastery: number) =>
  Math.round(riskReturn * 0.5 + diversification * 0.3 + mastery * 0.2);
const ranked = [...ROSTER].sort(
  (a, b) =>
    balancedScore(b.riskReturn, b.diversification, b.mastery) -
    balancedScore(a.riskReturn, a.diversification, a.mastery),
);

export function DemoLeaderboard() {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Class leaderboard</h2>
        <p className="text-sm text-muted-foreground">
          Fictional class · Normalised sample scores · 50% risk-adjusted return, 30%
          diversification, 20% mastery
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-muted-foreground">
            <tr>
              <th className="p-3">Rank / handle</th>
              <th className="p-3">Risk-adjusted</th>
              <th className="p-3">Diversification</th>
              <th className="p-3">Mastery</th>
              <th className="p-3">Balanced</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((s, i) => (
              <tr key={s.handle} className="border-b">
                <td className="p-3 font-semibold">
                  {i + 1}. {s.handle}
                </td>
                <td className="p-3">{s.riskReturn}</td>
                <td className="p-3">{s.diversification}</td>
                <td className="p-3">{s.mastery}%</td>
                <td className="p-3 font-bold text-primary">
                  {balancedScore(s.riskReturn, s.diversification, s.mastery)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
export function TeacherDemo() {
  return <EducationTeacherboard />;
}
export function ParentDemo() {
  return <EducationParentCompanion />;
}
