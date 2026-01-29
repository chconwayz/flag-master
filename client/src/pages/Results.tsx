import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Trophy, Home, RotateCcw, Share2 } from "lucide-react";
import { Layout } from "@/components/ui/Layout";
import { useGameStore } from "@/lib/store";
import { useSubmitScore } from "@/hooks/use-game-data";
import { cn } from "@/lib/utils";

export default function Results() {
  const [, setLocation] = useLocation();
  const { score, questions, settings, resetGame } = useGameStore();
  const submitScore = useSubmitScore();
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const percentage = Math.round((score / questions.length) * 100);
  
  // Determine message based on score
  let message = "Keep Practicing!";
  let subMessage = "Every flag you learn opens up the world a little more.";
  let icon = "🌱";

  if (percentage >= 100) {
    message = "Perfect Score!";
    subMessage = "You are a true master of flags!";
    icon = "👑";
  } else if (percentage >= 80) {
    message = "Excellent!";
    subMessage = "You have impressive geography knowledge.";
    icon = "🌟";
  } else if (percentage >= 60) {
    message = "Good Job!";
    subMessage = "You're getting better with every round.";
    icon = "👍";
  }

  useEffect(() => {
    // Only fire confetti on good scores
    if (percentage >= 60) {
      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 2,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#22c55e', '#3b82f6', '#f59e0b']
        });
        confetti({
          particleCount: 2,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#22c55e', '#3b82f6', '#f59e0b']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }

    // Auto-save score
    if (!hasSubmitted && questions.length > 0) {
      submitScore.mutate({
        playerName: "Player", // Could add name input later
        mode: settings.mode,
        difficulty: settings.difficulty,
        region: settings.region,
        score: score,
        totalQuestions: questions.length,
      });
      setHasSubmitted(true);
    }
  }, [percentage]);

  const handleHome = () => {
    resetGame();
    setLocation("/");
  };

  const handleRetry = () => {
    // Reset but keep settings, go to home to restart process logic
    // A better implementation might restart immediately, but Home handles generation
    resetGame();
    setLocation("/"); 
  };

  if (questions.length === 0) {
    setLocation("/"); // Redirect if accessed directly
    return null;
  }

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 max-w-lg mx-auto text-center">
        
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-8xl mb-4"
        >
          {icon}
        </motion.div>

        <div className="space-y-2">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-display font-bold text-foreground"
          >
            {message}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground text-lg"
          >
            {subMessage}
          </motion.p>
        </div>

        {/* Score Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="w-full bg-white rounded-3xl p-8 shadow-xl border border-border/50 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500" />
          
          <div className="flex flex-col items-center gap-2">
            <span className="text-sm font-bold uppercase text-muted-foreground tracking-widest">Final Score</span>
            <div className="text-7xl font-display font-bold text-primary flex items-baseline">
              {score}
              <span className="text-2xl text-muted-foreground ml-2">/ {questions.length}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-dashed">
            <div className="text-center">
              <p className="text-xs font-bold text-muted-foreground uppercase">Difficulty</p>
              <p className="font-semibold capitalize">{settings.difficulty}</p>
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-muted-foreground uppercase">Region</p>
              <p className="font-semibold capitalize">{settings.region}</p>
            </div>
          </div>
        </motion.div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 w-full mt-4">
          <button
            onClick={handleRetry}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold bg-white border-2 border-border text-foreground hover:bg-muted/50 hover:border-primary/30 transition-all"
          >
            <RotateCcw className="w-5 h-5" />
            Play Again
          </button>
          <button
            onClick={handleHome}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all"
          >
            <Home className="w-5 h-5" />
            Home
          </button>
        </div>

      </div>
    </Layout>
  );
}
