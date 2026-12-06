import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useDemo } from "@/components/app/DemoProvider";
import { readOwnDefense, submitDefense } from "@/lib/competition.functions";
import { type DefenseInput, lockSampleDefense } from "@/lib/competition-defense";
import { learnerKey, selectedCohort } from "@/lib/education-ecosystem";
import { toast } from "sonner";

export function useDefense() {
  const { guest, view, education, setEducation, workspaceId } = useDemo();
  const sample = guest || view !== "student";
  const cohort = selectedCohort(education);
  const key = learnerKey(cohort?.id ?? "coast-10", "simulation");
  const client = useQueryClient();
  const read = useServerFn(readOwnDefense);
  const submit = useServerFn(submitDefense);
  const query = useQuery({ queryKey: ["portfolio-defense", workspaceId], queryFn: () => read(), enabled: !sample });
  const mutation = useMutation({
    mutationFn: async (input: DefenseInput) => {
      if (sample) {
        const record = lockSampleDefense(education.defenses[key], input, new Date().toISOString());
        setEducation((old) => ({ ...old, defenses: { ...old.defenses, [key]: old.defenses[key] ?? record } }));
        return null;
      }
      return submit({ data: input });
    },
    onSuccess: (saved) => {
      if (!sample) { client.setQueryData(["portfolio-defense", workspaceId], saved); void client.invalidateQueries({ queryKey: ["account"] }); }
      toast.success(sample ? "Sample defense locked · no account XP awarded" : "Defense submitted · 150 XP awarded once");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Couldn't save your defense. Try again."),
  });
  const saved = sample ? education.defenses[key] : query.data;
  return { saved, sample, submit: mutation.mutate, pending: mutation.isPending, loading: !sample && query.isPending, error: !sample ? query.error : null, retry: query.refetch };
}