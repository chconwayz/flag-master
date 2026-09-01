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

export class MemStorage implements IStorage {
  private flags: Map<number, FlagRecord> = new Map();
  private gameResults: Map<number, GameResult> = new Map();
  private flagIdCounter = 1;
  private gameResultIdCounter = 1;

  async getFlags(): Promise<FlagRecord[]> {
    return Array.from(this.flags.values());
  }

  async getFlagByCode(code: string): Promise<FlagRecord | undefined> {
    return Array.from(this.flags.values()).find((f) => f.code === code);
  }

  async createFlag(flag: InsertFlag): Promise<FlagRecord> {
    const id = this.flagIdCounter++;
    const newFlag: FlagRecord = {
      id,
      code: flag.code,
      name: flag.name,
      region: flag.region,
      difficulty: flag.difficulty,
      description: flag.description,
      similarTo: (flag.similarTo as string[]) ?? [],
    };
    this.flags.set(id, newFlag);
    return newFlag;
  }

  async getFlagCount(): Promise<number> {
    return this.flags.size;
  }

  async getGameResults(): Promise<GameResult[]> {
    return Array.from(this.gameResults.values())
      .sort(
        (a, b) =>
          b.score - a.score ||
          ((b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)),
      )
      .slice(0, 50);
  }

  async createGameResult(result: InsertGameResult): Promise<GameResult> {
    const id = this.gameResultIdCounter++;
    const newResult: GameResult = {
      id,
      playerName: result.playerName ?? "Anonymous",
      mode: result.mode,
      difficulty: result.difficulty,
      region: result.region,
      score: result.score,
      totalQuestions: result.totalQuestions,
      createdAt: new Date(),
    };
    this.gameResults.set(id, newResult);
    return newResult;
  }
}

export class DatabaseStorage implements IStorage {
  private fallback: MemStorage = new MemStorage();

  async getFlags(): Promise<FlagRecord[]> {
    if (!db) return this.fallback.getFlags();
    try {
      return await db.select().from(flags);
    } catch {
      return this.fallback.getFlags();
    }
  }

  async getFlagByCode(code: string): Promise<FlagRecord | undefined> {
    if (!db) return this.fallback.getFlagByCode(code);
    try {
      const [flag] = await db.select().from(flags).where(eq(flags.code, code));
      return flag;
    } catch {
      return this.fallback.getFlagByCode(code);
    }
  }

  async createFlag(flag: InsertFlag): Promise<FlagRecord> {
    if (!db) return this.fallback.createFlag(flag);
    try {
      const [newFlag] = await db.insert(flags).values(flag).returning();
      return newFlag;
    } catch {
      return this.fallback.createFlag(flag);
    }
  }

  async getFlagCount(): Promise<number> {
    if (!db) return this.fallback.getFlagCount();
    try {
      const result = await db.select().from(flags);
      return result.length;
    } catch {
      return this.fallback.getFlagCount();
    }
  }

  async getGameResults(): Promise<GameResult[]> {
    if (!db) return this.fallback.getGameResults();
    try {
      return await db
        .select()
        .from(gameResults)
        .orderBy(desc(gameResults.score), desc(gameResults.createdAt))
        .limit(50);
    } catch {
      return this.fallback.getGameResults();
    }
  }

  async createGameResult(result: InsertGameResult): Promise<GameResult> {
    if (!db) return this.fallback.createGameResult(result);
    try {
      const [newResult] = await db
        .insert(gameResults)
        .values(result)
        .returning();
      return newResult;
    } catch {
      return this.fallback.createGameResult(result);
    }
  }
}

export const storage = db ? new DatabaseStorage() : new MemStorage();

