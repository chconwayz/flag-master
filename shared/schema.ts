import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const gameResults = pgTable("game_results", {
  id: serial("id").primaryKey(),
  playerName: text("player_name").notNull().default("Anonymous"),
  mode: text("mode").notNull(), // 'guess-country' | 'guess-flag' | 'guess-description' | 'draw-flag'
  difficulty: text("difficulty").notNull(), // 'easy' | 'medium' | 'hard'
  region: text("region").notNull(), // 'global' | 'europe' | 'asia' | etc.
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEMAS ===
export const insertGameResultSchema = createInsertSchema(gameResults).omit({ 
  id: true, 
  createdAt: true 
});

// === TYPES ===
export type GameResult = typeof gameResults.$inferSelect;
export type InsertGameResult = z.infer<typeof insertGameResultSchema>;

// === APP SPECIFIC TYPES (Non-database) ===
export type Difficulty = 'easy' | 'medium' | 'hard';
export type Region = 'global' | 'africa' | 'americas' | 'asia' | 'europe' | 'oceania';
export type GameMode = 'guess-country' | 'guess-flag' | 'guess-description' | 'draw-flag';

export interface Flag {
  code: string; // ISO 2-letter code (lowercase)
  name: string;
  region: Region;
  difficulty: Difficulty;
  description: string;
  similarTo?: string[]; // Codes of similar flags for distractors
}

export interface Question {
  id: number;
  type: GameMode;
  target: Flag;
  options?: Flag[]; // For multiple choice
}

export interface GameState {
  questions: Question[];
  currentIndex: number;
  score: number;
  isFinished: boolean;
  answers: boolean[]; // Track correct/incorrect for each question
}
