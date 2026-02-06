import { db } from "./db";
import { flags, gameResults, type InsertFlag, type FlagRecord, type InsertGameResult, type GameResult } from "@shared/schema";
import { desc, eq } from "drizzle-orm";

export interface IStorage {
  getFlags(): Promise<FlagRecord[]>;
  getFlagByCode(code: string): Promise<FlagRecord | undefined>;
  createFlag(flag: InsertFlag): Promise<FlagRecord>;
  getFlagCount(): Promise<number>;
  getGameResults(): Promise<GameResult[]>;
  createGameResult(result: InsertGameResult): Promise<GameResult>;
}

export class DatabaseStorage implements IStorage {
  async getFlags(): Promise<FlagRecord[]> {
    return await db.select().from(flags);
  }

  async getFlagByCode(code: string): Promise<FlagRecord | undefined> {
    const [flag] = await db.select().from(flags).where(eq(flags.code, code));
    return flag;
  }

  async createFlag(flag: InsertFlag): Promise<FlagRecord> {
    const [newFlag] = await db.insert(flags).values(flag).returning();
    return newFlag;
  }

  async getFlagCount(): Promise<number> {
    const result = await db.select().from(flags);
    return result.length;
  }

  async getGameResults(): Promise<GameResult[]> {
    return await db.select()
      .from(gameResults)
      .orderBy(desc(gameResults.score), desc(gameResults.createdAt))
      .limit(50);
  }

  async createGameResult(result: InsertGameResult): Promise<GameResult> {
    const [newResult] = await db.insert(gameResults)
      .values(result)
      .returning();
    return newResult;
  }
}

export const storage = new DatabaseStorage();
