import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";

type GeneratePlanInput = z.infer<typeof api.ai.generatePlan.input>;

export function useGenerateAIPlan() {
  return useMutation({
    mutationFn: async (data: GeneratePlanInput) => {
      const validated = api.ai.generatePlan.input.parse(data);
      const res = await fetch(api.ai.generatePlan.path, {
        method: api.ai.generatePlan.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to generate AI plan");
      return api.ai.generatePlan.responses[200].parse(await res.json());
    },
  });
}
