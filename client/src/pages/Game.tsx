import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Check, X, ArrowRight, RefreshCcw, RotateCcw } from "lucide-react";
import { Layout } from "@/components/ui/Layout";
import { useGameStore } from "@/lib/store";
import { FlagCard } from "@/components/game/FlagCard";
import { DrawingCanvas } from "@/components/game/DrawingCanvas";
import { cn } from "@/lib/utils";
import type { Question } from "@shared/schema";
import { getFlagUrl } from "@/lib/game-logic";

export default function Game() {
  const [, setLocation] = useLocation();
  const { 
    questions, 
    currentIndex, 
    score, 
    answerQuestion, 
    nextQuestion, 
    isPlaying 
  } = useGameStore();

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showDrawReveal, setShowDrawReveal] = useState(false);

  // Redirect if no active game
  useEffect(() => {
    if (!isPlaying || questions.length === 0) {
      setLocation("/");
    }
  }, [isPlaying, questions, setLocation]);

  // Current Question Data
  const currentQ = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;

  if (!currentQ) return null;

  const handleChoice = (answerCode: string) => {
    if (isAnswered) return;
    
    setSelectedOption(answerCode);
    setIsAnswered(true);
    
    const isCorrect = answerCode === currentQ.target.code;
    answerQuestion(isCorrect);

    if (isCorrect) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#22c55e', '#ffffff']
      });
    }
  };

  const handleNext = () => {
    if (isLastQuestion) {
      setLocation("/results");
    } else {
      setSelectedOption(null);
      setIsAnswered(false);
      setShowDrawReveal(false);
      nextQuestion();
    }
  };

  // Render different modes
  const renderContent = () => {
    switch (currentQ.type) {
      case 'guess-country':
        return <GuessCountryMode question={currentQ} onAnswer={handleChoice} selected={selectedOption} revealed={isAnswered} />;
      case 'guess-flag':
        return <GuessFlagMode question={currentQ} onAnswer={handleChoice} selected={selectedOption} revealed={isAnswered} />;
      case 'guess-description':
        return <GuessDescMode question={currentQ} onAnswer={handleChoice} selected={selectedOption} revealed={isAnswered} />;
      case 'draw-flag':
        return (
          <DrawFlagMode 
            question={currentQ} 
            isRevealed={showDrawReveal} 
            onReveal={() => setShowDrawReveal(true)}
            onTryAgain={() => setShowDrawReveal(false)}
            onSelfGrade={(correct) => {
              answerQuestion(correct);
              handleNext();
            }}
          />
        );
      default:
        return <div>Unknown mode</div>;
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Progress Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex flex-col">
            <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Question</span>
            <span className="text-2xl font-display font-bold text-foreground">
              {currentIndex + 1} <span className="text-muted-foreground text-lg">/ {questions.length}</span>
            </span>
          </div>
          
          <div className="flex flex-col items-end">
            <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Score</span>
            <span className="text-2xl font-display font-bold text-primary">
              {score}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-muted rounded-full mb-8 overflow-hidden">
          <motion.div 
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex) / questions.length) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>

        {/* Question Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="min-h-[400px]"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>

        {/* Next Button (Only for multiple choice modes when answered) */}
        {currentQ.type !== 'draw-flag' && isAnswered && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-8 left-0 right-0 flex justify-center z-40 px-4"
          >
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-8 py-4 bg-foreground text-white rounded-full font-bold shadow-2xl hover:bg-black hover:scale-105 transition-all duration-200"
            >
              {isLastQuestion ? "Finish Quiz" : "Next Question"}
              <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}

// ============================================
// SUB-COMPONENTS FOR MODES
// ============================================

function GuessCountryMode({ question, onAnswer, selected, revealed }: any) {
  return (
    <div className="flex flex-col items-center gap-8">
      <h2 className="text-2xl font-bold text-center">Which country does this flag belong to?</h2>
      
      <div className="w-full max-w-md mx-auto">
        <FlagCard 
          code={question.target.code} 
          name="?" 
          className="shadow-2xl"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        {question.options.map((opt: any) => {
          const isSelected = selected === opt.code;
          const isCorrect = opt.code === question.target.code;
          
          let stateClass = "bg-white border-border hover:border-primary/50 hover:bg-primary/5";
          if (revealed) {
            if (isCorrect) stateClass = "bg-green-100 border-green-500 text-green-800 ring-1 ring-green-500";
            else if (isSelected) stateClass = "bg-red-100 border-red-500 text-red-800 opacity-80";
            else stateClass = "bg-white border-gray-200 opacity-50";
          }

          return (
            <button
              key={opt.code}
              onClick={() => onAnswer(opt.code)}
              disabled={revealed}
              className={cn(
                "p-4 rounded-xl border-2 font-semibold text-lg transition-all duration-200 text-left flex items-center justify-between",
                stateClass
              )}
            >
              {opt.name}
              {revealed && isCorrect && <Check className="w-5 h-5 text-green-600" />}
              {revealed && isSelected && !isCorrect && <X className="w-5 h-5 text-red-600" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function GuessFlagMode({ question, onAnswer, selected, revealed }: any) {
  return (
    <div className="flex flex-col items-center gap-8">
      <h2 className="text-2xl font-bold text-center">
        Select the flag for <span className="text-primary">{question.target.name}</span>
      </h2>

      <div className="grid grid-cols-2 gap-6 w-full">
        {question.options.map((opt: any) => {
          const isSelected = selected === opt.code;
          const isCorrect = opt.code === question.target.code;
          
          let ringClass = "ring-transparent";
          if (revealed) {
            if (isCorrect) ringClass = "ring-4 ring-green-500 ring-offset-2";
            else if (isSelected) ringClass = "ring-4 ring-red-500 ring-offset-2 opacity-50";
            else ringClass = "opacity-40";
          }

          return (
            <button
              key={opt.code}
              onClick={() => onAnswer(opt.code)}
              disabled={revealed}
              className={cn(
                "rounded-xl transition-all duration-200 outline-none",
                ringClass,
                !revealed && "hover:scale-105 hover:ring-4 hover:ring-primary/30"
              )}
            >
              <FlagCard code={opt.code} name={opt.name} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function GuessDescMode({ question, onAnswer, selected, revealed }: any) {
  return (
    <div className="flex flex-col items-center gap-8">
      <h2 className="text-2xl font-bold text-center">
        Description of the flag of <span className="text-primary">{question.target.name}</span>?
      </h2>

      <div className="grid grid-cols-1 gap-4 w-full">
        {question.options.map((opt: any) => {
          const isSelected = selected === opt.code;
          const isCorrect = opt.code === question.target.code;
          
          let stateClass = "bg-white border-border hover:border-primary/50 hover:bg-primary/5";
          if (revealed) {
            if (isCorrect) stateClass = "bg-green-100 border-green-500 text-green-800 ring-1 ring-green-500";
            else if (isSelected) stateClass = "bg-red-100 border-red-500 text-red-800 opacity-80";
            else stateClass = "bg-white border-gray-200 opacity-50";
          }

          return (
            <button
              key={opt.code}
              onClick={() => onAnswer(opt.code)}
              disabled={revealed}
              className={cn(
                "p-6 rounded-xl border-2 text-left transition-all duration-200 flex items-start gap-4",
                stateClass
              )}
            >
              <div className="flex-1">
                <p className="font-medium text-lg leading-relaxed">{opt.description || `No description available for ${opt.name}`}</p>
              </div>
              {revealed && isCorrect && <Check className="w-6 h-6 text-green-600 shrink-0 mt-1" />}
              {revealed && isSelected && !isCorrect && <X className="w-6 h-6 text-red-600 shrink-0 mt-1" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DrawFlagMode({ question, isRevealed, onReveal, onTryAgain, onSelfGrade }: any) {
  const [showTryAgain, setShowTryAgain] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);

  const handleTryAgain = () => {
    setShowTryAgain(false);
    setCanvasKey(k => k + 1);
    onTryAgain();
  };

  const handleMissed = () => {
    setShowTryAgain(true);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <h2 className="text-2xl font-bold text-center">
        Draw the flag of <span className="text-primary">{question.target.name}</span>
      </h2>

      <div className={cn("w-full transition-all duration-500", isRevealed ? "opacity-50 pointer-events-none grayscale" : "opacity-100")}>
        <DrawingCanvas key={canvasKey} />
      </div>

      {!isRevealed ? (
        <button
          data-testid="button-reveal-answer"
          onClick={onReveal}
          className="mt-4 px-8 py-3 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg hover:bg-primary/90 hover:scale-105 transition-all"
        >
          Reveal Answer
        </button>
      ) : (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="flex flex-col items-center gap-6 w-full bg-white p-6 rounded-2xl shadow-xl border border-border"
        >
          <div className="text-center">
            <p className="text-muted-foreground font-semibold mb-2">The correct flag is:</p>
            <div className="w-64 mx-auto">
              <FlagCard code={question.target.code} name={question.target.name} />
            </div>
          </div>

          <div className="flex flex-col gap-2 text-center w-full">
            <p className="text-lg font-bold">How did you do?</p>
            {!showTryAgain ? (
              <div className="flex gap-4 justify-center w-full">
                <button
                  data-testid="button-missed-it"
                  onClick={handleMissed}
                  className="flex-1 py-3 px-4 bg-red-100 text-red-700 rounded-xl font-bold hover:bg-red-200 transition-colors flex items-center justify-center gap-2"
                >
                  <X className="w-5 h-5" /> I missed it
                </button>
                <button
                  data-testid="button-got-it"
                  onClick={() => onSelfGrade(true)}
                  className="flex-1 py-3 px-4 bg-green-100 text-green-700 rounded-xl font-bold hover:bg-green-200 transition-colors flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" /> I got it!
                </button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4 justify-center w-full"
              >
                <button
                  data-testid="button-try-again"
                  onClick={handleTryAgain}
                  className="flex-1 py-3 px-4 bg-amber-100 text-amber-700 rounded-xl font-bold hover:bg-amber-200 transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-5 h-5" /> Try Again
                </button>
                <button
                  data-testid="button-skip"
                  onClick={() => onSelfGrade(false)}
                  className="flex-1 py-3 px-4 bg-red-100 text-red-700 rounded-xl font-bold hover:bg-red-200 transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowRight className="w-5 h-5" /> Skip
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
