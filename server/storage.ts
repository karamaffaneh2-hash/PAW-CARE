import { db } from "./db";
import { pets, reminders, type Pet, type InsertPet, type Reminder, type InsertReminder } from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Pet operations
  getPets(sessionId: string): Promise<Pet[]>;
  getPet(id: number): Promise<Pet | undefined>;
  createPet(pet: InsertPet): Promise<Pet>;
  updatePet(id: number, pet: Partial<InsertPet>): Promise<Pet | undefined>;
  deletePet(id: number): Promise<void>;

  // Reminder operations
  getReminders(petId: number): Promise<Reminder[]>;
  getReminder(id: number): Promise<Reminder | undefined>;
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  updateReminder(id: number, reminder: Partial<InsertReminder>): Promise<Reminder | undefined>;
  deleteReminder(id: number): Promise<void>;
  
  // Backward compatibility aliases
  getCats(sessionId: string): Promise<Pet[]>;
  getCat(id: number): Promise<Pet | undefined>;
  createCat(cat: InsertPet): Promise<Pet>;
  updateCat(id: number, cat: Partial<InsertPet>): Promise<Pet | undefined>;
  deleteCat(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getPets(sessionId: string): Promise<Pet[]> {
    if (!sessionId) {
      return await db.select().from(pets);
    }
    return await db.select().from(pets).where(eq(pets.sessionId, sessionId));
  }

  async getPet(id: number): Promise<Pet | undefined> {
    const [pet] = await db.select().from(pets).where(eq(pets.id, id));
    return pet;
  }

  async createPet(pet: InsertPet): Promise<Pet> {
    const [newPet] = await db.insert(pets).values(pet).returning();
    return newPet;
  }

  async updatePet(id: number, petUpdates: Partial<InsertPet>): Promise<Pet | undefined> {
    const [updatedPet] = await db
      .update(pets)
      .set(petUpdates)
      .where(eq(pets.id, id))
      .returning();
    return updatedPet;
  }

  async deletePet(id: number): Promise<void> {
    await db.delete(pets).where(eq(pets.id, id));
  }

  async getReminders(petId: number): Promise<Reminder[]> {
    return await db.select().from(reminders).where(eq(reminders.petId, petId));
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

  // Compatibility implementations
  async getCats(sessionId: string) { return this.getPets(sessionId); }
  async getCat(id: number) { return this.getPet(id); }
  async createCat(cat: InsertPet) { return this.createPet(cat); }
  async updateCat(id: number, cat: Partial<InsertPet>) { return this.updatePet(id, cat); }
  async deleteCat(id: number) { return this.deletePet(id); }
}

export const storage = new DatabaseStorage();
