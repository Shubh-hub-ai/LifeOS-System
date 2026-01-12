import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type DailyEntryInput } from "@shared/routes";

export function useDailyEntry(date: string) {
  return useQuery({
    queryKey: [api.daily.get.path, date],
    queryFn: async () => {
      const url = buildUrl(api.daily.get.path, { date });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch daily entry");
      return api.daily.get.responses[200].parse(await res.json());
    },
  });
}

export function useUpsertDailyEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: DailyEntryInput) => {
      const validated = api.daily.upsert.input.parse(data);
      const res = await fetch(api.daily.upsert.path, {
        method: api.daily.upsert.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to save daily entry");
      return api.daily.upsert.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.daily.get.path, variables.date] });
    },
  });
}
