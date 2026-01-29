import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Difficulty, Region, GameMode, Question, Flag } from "@shared/schema";

interface GameSettings {
  difficulty: Difficulty;
  region: Region;
  mode: GameMode;
}

interface GameState {
  // Settings
  settings: GameSettings;
  setSettings: (settings: Partial<GameSettings>) => void;
  
  // Active Game Session
  isPlaying: boolean;
  questions: Question[];
  currentIndex: number;
  score: number;
  answers: boolean[]; // true = correct, false = incorrect
  
  // Actions
  startGame: (questions: Question[]) => void;
  answerQuestion: (isCorrect: boolean) => void;
  nextQuestion: () => void;
  endGame: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      settings: {
        difficulty: 'medium',
        region: 'global',
        mode: 'guess-country',
      },
      setSettings: (newSettings) => 
        set((state) => ({ settings: { ...state.settings, ...newSettings } })),

      isPlaying: false,
      questions: [],
      currentIndex: 0,
      score: 0,
      answers: [],

      startGame: (questions) => set({
        isPlaying: true,
        questions,
        currentIndex: 0,
        score: 0,
        answers: [],
      }),

      answerQuestion: (isCorrect) => set((state) => ({
        score: isCorrect ? state.score + 1 : state.score,
        answers: [...state.answers, isCorrect],
      })),

      nextQuestion: () => set((state) => ({
        currentIndex: state.currentIndex + 1,
      })),

      endGame: () => set({ isPlaying: false }),
      
      resetGame: () => set({
        isPlaying: false,
        questions: [],
        currentIndex: 0,
        score: 0,
        answers: [],
      }),
    }),
    {
      name: 'flags-trainer-storage',
      partialize: (state) => ({ settings: state.settings }), // Only persist settings
    }
  )
);
