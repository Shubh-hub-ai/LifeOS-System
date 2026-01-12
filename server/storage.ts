import { db } from "./db";
import {
  goals,
  dailyEntries,
  type Goal,
  type InsertGoal,
  type DailyEntry,
  type InsertDailyEntry,
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Goals
  getGoals(userId: string): Promise<Goal[]>;
  getGoal(id: number): Promise<Goal | undefined>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: number, updates: Partial<InsertGoal>): Promise<Goal>;
  deleteGoal(id: number): Promise<void>;

  // Daily Entries
  getDailyEntry(userId: string, date: string): Promise<DailyEntry | undefined>;
  upsertDailyEntry(entry: InsertDailyEntry): Promise<DailyEntry>;
}

export class DatabaseStorage implements IStorage {
  // Goals
  async getGoals(userId: string): Promise<Goal[]> {
    return await db.select().from(goals).where(eq(goals.userId, userId));
  }

  async getGoal(id: number): Promise<Goal | undefined> {
    const [goal] = await db.select().from(goals).where(eq(goals.id, id));
    return goal;
  }

  async createGoal(goal: InsertGoal): Promise<Goal> {
    const [newGoal] = await db.insert(goals).values(goal).returning();
    return newGoal;
  }

  async updateGoal(id: number, updates: Partial<InsertGoal>): Promise<Goal> {
    const [updatedGoal] = await db
      .update(goals)
      .set(updates)
      .where(eq(goals.id, id))
      .returning();
    return updatedGoal;
  }

  async deleteGoal(id: number): Promise<void> {
    await db.delete(goals).where(eq(goals.id, id));
  }

  // Daily Entries
  async getDailyEntry(userId: string, date: string): Promise<DailyEntry | undefined> {
    const [entry] = await db
      .select()
      .from(dailyEntries)
      .where(and(eq(dailyEntries.userId, userId), eq(dailyEntries.date, date)));
    return entry;
  }

  async upsertDailyEntry(entry: InsertDailyEntry): Promise<DailyEntry> {
    // Check if exists first to decide update vs insert (or use onConflict if constraint existed)
    // Since we didn't make (userId, date) unique in schema, we'll check manually or assume app logic handles it.
    // Ideally we should have a unique constraint. For MVP logic:
    const existing = await this.getDailyEntry(entry.userId, entry.date);
    
    if (existing) {
      const [updated] = await db
        .update(dailyEntries)
        .set(entry)
        .where(eq(dailyEntries.id, existing.id))
        .returning();
      return updated;
    } else {
      const [newEntry] = await db.insert(dailyEntries).values(entry).returning();
      return newEntry;
    }
  }
}

export const storage = new DatabaseStorage();
