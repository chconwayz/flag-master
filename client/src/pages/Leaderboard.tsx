import { useGameResults } from "@/hooks/use-game-data";
import { Layout } from "@/components/ui/Layout";
import { format } from "date-fns";
import { Trophy, Medal, MapPin, Target } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Leaderboard() {
  const { data: results, isLoading } = useGameResults();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  // Sort by score (descending), then date (newest)
  const sortedResults = results?.sort((a, b) => {
    // Calculate percentage for comparison
    const pctA = a.score / a.totalQuestions;
    const pctB = b.score / b.totalQuestions;
    if (pctB !== pctA) return pctB - pctA;
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  }) || [];

  return (
    <Layout>
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-display font-bold flex items-center justify-center gap-3">
            <Trophy className="w-8 h-8 text-yellow-500 fill-yellow-500" />
            Global Leaderboard
          </h1>
          <p className="text-muted-foreground">Top scores from players around the world</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/30 border-b border-border">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-muted-foreground uppercase tracking-wider">Rank</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-muted-foreground uppercase tracking-wider">Player</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-muted-foreground uppercase tracking-wider">Mode</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-muted-foreground uppercase tracking-wider">Score</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-muted-foreground uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sortedResults.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      No scores recorded yet. Be the first!
                    </td>
                  </tr>
                ) : (
                  sortedResults.map((result, index) => {
                    const isTop3 = index < 3;
                    const rankColor = index === 0 ? "text-yellow-500" : index === 1 ? "text-gray-400" : index === 2 ? "text-amber-600" : "text-muted-foreground";
                    
                    return (
                      <tr key={result.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className={cn("flex items-center font-bold", rankColor)}>
                            {isTop3 ? <Medal className="w-5 h-5 mr-1" /> : <span className="w-5 mr-1" />}
                            #{index + 1}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-medium">
                          {result.playerName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <span className="text-sm font-semibold capitalize flex items-center gap-1">
                              <Target className="w-3 h-3 text-primary" /> {result.mode.replace('-', ' ')}
                            </span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1 capitalize">
                              <MapPin className="w-3 h-3" /> {result.region} • {result.difficulty}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-foreground">{result.score}</span>
                            <span className="text-sm text-muted-foreground">/ {result.totalQuestions}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-muted-foreground">
                          {result.createdAt ? format(new Date(result.createdAt), 'MMM d, yyyy') : '-'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
