import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Globe2, Play, Trophy, BookOpen, PenTool, Keyboard } from "lucide-react";
import { Layout } from "@/components/ui/Layout";
import { useGameStore } from "@/lib/store";
import { useFlags } from "@/hooks/use-game-data";
import { generateQuestions } from "@/lib/game-logic";
import { cn } from "@/lib/utils";
import type { Difficulty, Region, GameMode } from "@shared/schema";

const DIFFICULTIES: { id: Difficulty; label: string; color: string }[] = [
  { id: 'easy', label: 'Easy', color: 'bg-green-100 text-green-700 border-green-200' },
  { id: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  { id: 'hard', label: 'Hard', color: 'bg-red-100 text-red-700 border-red-200' },
];

const REGIONS: { id: Region; label: string }[] = [
  { id: 'global', label: 'All Regions' },
  { id: 'africa', label: 'Africa' },
  { id: 'americas', label: 'Americas' },
  { id: 'asia', label: 'Asia' },
  { id: 'europe', label: 'Europe' },
  { id: 'oceania', label: 'Oceania' },
];

const MODES: { id: GameMode; label: string; icon: any; desc: string }[] = [
  { id: 'guess-country', label: 'Guess Country', icon: Globe2, desc: 'Identify the country from its flag' },
  { id: 'guess-flag', label: 'Guess Flag', icon: Trophy, desc: 'Pick the right flag for the country' },
  { id: 'type-country', label: 'Type Country', icon: Keyboard, desc: 'Type the country name from its flag' },
  { id: 'guess-description', label: 'Trivia', icon: BookOpen, desc: 'Match flag descriptions' },
  { id: 'draw-flag', label: 'Draw Flag', icon: PenTool, desc: 'Sketch the flag from memory' },
];

export default function Home() {
  const [, setLocation] = useLocation();
  const { settings, setSettings, startGame } = useGameStore();
  const { data: flags, isLoading } = useFlags();
  const [isGenerating, setIsGenerating] = useState(false);

  const handleStart = () => {
    if (!flags) return;
    setIsGenerating(true);
    
    // Small delay for UX feel
    setTimeout(() => {
      const questions = generateQuestions(
        flags,
        20, // 20 questions per round
        settings.difficulty,
        settings.region,
        settings.mode
      );
      startGame(questions);
      setIsGenerating(false);
      setLocation("/game");
    }, 500);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-muted-foreground font-medium animate-pulse">Loading Flag Database...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-4 mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-display font-bold text-foreground"
          >
            Master the <span className="text-primary">Flags</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            Test your geography knowledge and learn flags from around the world with our interactive trainer.
          </motion.p>
        </div>

        {/* Game Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left Column: Mode Selection */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">1</span>
              Choose Mode
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {MODES.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setSettings({ mode: mode.id })}
                  className={cn(
                    "relative flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all duration-200",
                    settings.mode === mode.id
                      ? "border-primary bg-primary/5 shadow-md shadow-primary/10"
                      : "border-border bg-white hover:border-primary/50 hover:bg-white/50"
                  )}
                >
                  <div className={cn(
                    "p-3 rounded-lg",
                    settings.mode === mode.id ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                  )}>
                    <mode.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">{mode.label}</h3>
                    <p className="text-sm text-muted-foreground">{mode.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Right Column: Filters */}
          <div className="space-y-8">
            {/* Difficulty */}
            <section className="space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">2</span>
                Select Difficulty
              </h2>
              <div className="flex gap-3">
                {DIFFICULTIES.map((diff) => (
                  <button
                    key={diff.id}
                    onClick={() => setSettings({ difficulty: diff.id })}
                    className={cn(
                      "flex-1 py-3 px-4 rounded-xl font-semibold border-2 transition-all duration-200 capitalize",
                      settings.difficulty === diff.id
                        ? diff.color + " shadow-sm ring-2 ring-offset-2 ring-transparent"
                        : "bg-white border-border text-muted-foreground hover:border-gray-300"
                    )}
                  >
                    {diff.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Region */}
            <section className="space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">3</span>
                Select Region
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {REGIONS.map((region) => (
                  <button
                    key={region.id}
                    onClick={() => setSettings({ region: region.id })}
                    className={cn(
                      "py-2 px-3 rounded-lg text-sm font-medium border transition-all duration-200",
                      settings.region === region.id
                        ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20"
                        : "bg-white border-border text-foreground hover:border-primary/30"
                    )}
                  >
                    {region.label}
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Start Action */}
        <div className="pt-8 flex justify-center">
          <button
            onClick={handleStart}
            disabled={isGenerating || !flags}
            className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-primary to-blue-600 text-white font-bold text-lg shadow-xl shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Preparing Quiz...
              </>
            ) : (
              <>
                Start Learning
                <Play className="w-5 h-5 fill-current group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>
      </div>
    </Layout>
  );
}
