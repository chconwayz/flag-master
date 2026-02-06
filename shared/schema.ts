import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const flags = pgTable("flags", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  region: text("region").notNull(),
  difficulty: text("difficulty").notNull(),
  description: text("description").notNull(),
  similarTo: text("similar_to").array().default([]),
});

export const gameResults = pgTable("game_results", {
  id: serial("id").primaryKey(),
  playerName: text("player_name").notNull().default("Anonymous"),
  mode: text("mode").notNull(),
  difficulty: text("difficulty").notNull(),
  region: text("region").notNull(),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEMAS ===
export const insertFlagSchema = createInsertSchema(flags).omit({ id: true });
export const insertGameResultSchema = createInsertSchema(gameResults).omit({ 
  id: true, 
  createdAt: true 
});

// === TYPES ===
export type FlagRecord = typeof flags.$inferSelect;
export type InsertFlag = z.infer<typeof insertFlagSchema>;
export type GameResult = typeof gameResults.$inferSelect;
export type InsertGameResult = z.infer<typeof insertGameResultSchema>;

// === APP SPECIFIC TYPES (Non-database) ===
export type Difficulty = 'easy' | 'medium' | 'hard';
export type Region = 'global' | 'africa' | 'americas' | 'asia' | 'europe' | 'oceania';
export type GameMode = 'guess-country' | 'guess-flag' | 'type-country' | 'guess-description' | 'draw-flag';

export interface Flag {
  code: string;
  name: string;
  region: Region;
  difficulty: Difficulty;
  description: string;
  similarTo?: string[];
}

export interface Question {
  id: number;
  type: GameMode;
  target: Flag;
  options?: Flag[];
}

export interface GameState {
  questions: Question[];
  currentIndex: number;
  score: number;
  isFinished: boolean;
  answers: boolean[];
}
