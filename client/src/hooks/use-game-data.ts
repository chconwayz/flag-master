import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type GameResultInput } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// ============================================
// DATA HOOKS
// ============================================

export function useFlags() {
  return useQuery({
    queryKey: [api.flags.list.path],
    queryFn: async () => {
      const res = await fetch(api.flags.list.path);
      if (!res.ok) throw new Error('Failed to fetch flags');
      return api.flags.list.responses[200].parse(await res.json());
    },
    staleTime: 1000 * 60 * 60, // 1 hour - flags don't change often
  });
}

export function useGameResults() {
  return useQuery({
    queryKey: [api.results.list.path],
    queryFn: async () => {
      const res = await fetch(api.results.list.path);
      if (!res.ok) throw new Error('Failed to fetch results');
      return api.results.list.responses[200].parse(await res.json());
    },
  });
}

export function useSubmitScore() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: GameResultInput) => {
      const validated = api.results.create.input.parse(data);
      const res = await fetch(api.results.create.path, {
        method: api.results.create.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.results.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error('Failed to submit score');
      }
      return api.results.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.results.list.path] });
      toast({
        title: "Score Saved!",
        description: "Your result has been added to the leaderboard.",
        className: "bg-green-50 border-green-200 text-green-800",
      });
    },
    onError: (err) => {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    },
  });
}
