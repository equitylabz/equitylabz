import { useState } from "react";
import { Calculator, CheckCircle2 } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { superScenario } from "@/lib/classroom-learning";
import { money } from "@/lib/demo-market";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SuperSimulator() {
  const { state, setState } = useDemo();
  const [salary, setSalary] = useState(60000);
  const [rate, setRate] = useState(5);
  const [fee, setFee] = useState(0.5);
  const [ran, setRan] = useState(false);
  const results = superScenario(salary, rate, fee);
  const final = results[39];
  return (
    <section className="space-y-4 border-y py-5">
      <h3 className="flex items-center gap-2 text-xl font-bold">
        <Calculator className="text-primary" />
        40-year Super simulator
      </h3>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            id: "super-salary",
            label: "Annual salary (AUD)",
            value: salary,
            min: 0,
            max: 200000,
            step: 1000,
            set: setSalary,
          },
          {
            id: "super-return",
            label: "Assumed annual return (%)",
            value: rate,
            min: -5,
            max: 10,
            step: 0.5,
            set: setRate,
          },
          {
            id: "super-fee",
            label: "Annual fee (%)",
            value: fee,
            min: 0,
            max: 3,
            step: 0.1,
            set: setFee,
          },
        ].map((field) => (
          <div key={field.id}>
            <Label htmlFor={field.id}>{field.label}</Label>
            <Input
              id={field.id}
              type="number"
              className="mt-2"
              value={field.value}
              min={field.min}
              max={field.max}
              step={field.step}
              onChange={(e) => {
                const n = Number(e.target.value);
                field.set(Math.min(field.max, Math.max(field.min, Number.isFinite(n) ? n : 0)));
                setRan(false);
              }}
            />
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Teaching assumption: 12% of a constant salary contributed at each year-end. Returns and
        percentage fees apply to the opening balance. Excludes tax, insurance, inflation, wage
        changes and contribution caps; not a personal forecast.
      </p>
      <Button
        onClick={() => {
          setRan(true);
          setState((old) => ({
            ...old,
            reflections: {
              ...old.reflections,
              "super-scenario": JSON.stringify({ salary, rate, fee }),
            },
          }));
        }}
      >
        Run 40-year scenario
        <Calculator />
      </Button>
      {ran && final ? (
        <div aria-live="polite">
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-xs text-muted-foreground">Total contributions</dt>
              <dd className="mt-1 text-xl font-bold">{money(final.contributions)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Illustrative final balance</dt>
              <dd className="mt-1 text-xl font-bold text-primary">{money(final.balance)}</dd>
            </div>
          </dl>
          <svg
            viewBox="0 0 600 160"
            className="mt-3 w-full"
            role="img"
            aria-label="Illustrative superannuation balance over 40 years"
          >
            <polyline
              points={results
                .map(
                  (p, i) =>
                    `${10 + (i * 580) / 39},${145 - (p.balance / Math.max(final.balance, 1)) * 130}`,
                )
                .join(" ")}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="3"
            />
            <g fontSize="12" fill="var(--muted-foreground)">
              <text x="10" y="158">
                Year 1
              </text>
              <text x="590" y="158" textAnchor="end">
                Year 40
              </text>
            </g>
          </svg>
          <p className="text-sm">
            Change the fee or return assumption and run again. Which assumptions most change the
            result?
          </p>
        </div>
      ) : null}
      {state.reflections["super-scenario"] ? (
        <p className="flex items-center gap-2 text-sm font-semibold text-primary">
          <CheckCircle2 className="size-4" />
          Module 8 mission complete · scenario run on this device
        </p>
      ) : null}
    </section>
  );
}
