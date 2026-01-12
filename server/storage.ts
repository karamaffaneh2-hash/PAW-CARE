import { db } from "./db";
import { cats, reminders, type Cat, type InsertCat, type Reminder, type InsertReminder } from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Cat operations
  getCats(sessionId: string): Promise<Cat[]>;
  getCat(id: number): Promise<Cat | undefined>;
  createCat(cat: InsertCat): Promise<Cat>;
  updateCat(id: number, cat: Partial<InsertCat>): Promise<Cat | undefined>;
  deleteCat(id: number): Promise<void>;

  // Reminder operations
  getReminders(catId: number): Promise<Reminder[]>;
  getReminder(id: number): Promise<Reminder | undefined>;
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  updateReminder(id: number, reminder: Partial<InsertReminder>): Promise<Reminder | undefined>;
  deleteReminder(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getCats(sessionId: string): Promise<Cat[]> {
    if (!sessionId) {
      return await db.select().from(cats);
    }
    return await db.select().from(cats).where(eq(cats.sessionId, sessionId));
  }

  async getCat(id: number): Promise<Cat | undefined> {
    const [cat] = await db.select().from(cats).where(eq(cats.id, id));
    return cat;
  }

  async createCat(cat: InsertCat): Promise<Cat> {
    const [newCat] = await db.insert(cats).values(cat).returning();
    return newCat;
  }

  async updateCat(id: number, catUpdates: Partial<InsertCat>): Promise<Cat | undefined> {
    const [updatedCat] = await db
      .update(cats)
      .set(catUpdates)
      .where(eq(cats.id, id))
      .returning();
    return updatedCat;
  }

  async deleteCat(id: number): Promise<void> {
    await db.delete(cats).where(eq(cats.id, id));
  }

  async getReminders(catId: number): Promise<Reminder[]> {
    return await db.select().from(reminders).where(eq(reminders.catId, catId));
  }

  async getReminder(id: number): Promise<Reminder | undefined> {
    const [reminder] = await db.select().from(reminders).where(eq(reminders.id, id));
    return reminder;
  }

  async createReminder(reminder: InsertReminder): Promise<Reminder> {
    const [newReminder] = await db.insert(reminders).values(reminder).returning();
    return newReminder;
  }

  async updateReminder(id: number, reminderUpdates: Partial<InsertReminder>): Promise<Reminder | undefined> {
    const [updatedReminder] = await db
      .update(reminders)
      .set(reminderUpdates)
      .where(eq(reminders.id, id))
      .returning();
    return updatedReminder;
  }

  async deleteReminder(id: number): Promise<void> {
    await db.delete(reminders).where(eq(reminders.id, id));
  }
}

export const storage = new DatabaseStorage();
