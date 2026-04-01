import { db } from "./db";
import {
  pets, reminders, adoptionPosts,
  type Pet, type InsertPet,
  type Reminder, type InsertReminder,
  type AdoptionPost, type InsertAdoptionPost,
} from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";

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

  // Adoption post operations
  getAdoptionPosts(): Promise<AdoptionPost[]>;
  getAdoptionPost(id: number): Promise<AdoptionPost | undefined>;
  createAdoptionPost(post: InsertAdoptionPost): Promise<AdoptionPost>;
  likeAdoptionPost(id: number): Promise<AdoptionPost | undefined>;
  deleteAdoptionPost(id: number, sessionId: string): Promise<void>;

  // Backward compatibility aliases
  getCats(sessionId: string): Promise<Pet[]>;
  getCat(id: number): Promise<Pet | undefined>;
  createCat(cat: InsertPet): Promise<Pet>;
  updateCat(id: number, cat: Partial<InsertPet>): Promise<Pet | undefined>;
  deleteCat(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // ── Pets ──────────────────────────────────────────────────────────────────

  async getPets(sessionId: string): Promise<Pet[]> {
    if (!sessionId) return await db.select().from(pets);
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
    const [updated] = await db.update(pets).set(petUpdates).where(eq(pets.id, id)).returning();
    return updated;
  }

  async deletePet(id: number): Promise<void> {
    await db.delete(pets).where(eq(pets.id, id));
  }

  // ── Reminders ─────────────────────────────────────────────────────────────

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
    const [updated] = await db.update(reminders).set(reminderUpdates).where(eq(reminders.id, id)).returning();
    return updated;
  }

  async deleteReminder(id: number): Promise<void> {
    await db.delete(reminders).where(eq(reminders.id, id));
  }

  // ── Adoption Posts ─────────────────────────────────────────────────────────

  async getAdoptionPosts(): Promise<AdoptionPost[]> {
    return await db.select().from(adoptionPosts).orderBy(desc(adoptionPosts.createdAt));
  }

  async getAdoptionPost(id: number): Promise<AdoptionPost | undefined> {
    const [post] = await db.select().from(adoptionPosts).where(eq(adoptionPosts.id, id));
    return post;
  }

  async createAdoptionPost(post: InsertAdoptionPost): Promise<AdoptionPost> {
    const [newPost] = await db.insert(adoptionPosts).values(post).returning();
    return newPost;
  }

  async likeAdoptionPost(id: number): Promise<AdoptionPost | undefined> {
    const post = await this.getAdoptionPost(id);
    if (!post) return undefined;
    const [updated] = await db
      .update(adoptionPosts)
      .set({ likes: post.likes + 1 })
      .where(eq(adoptionPosts.id, id))
      .returning();
    return updated;
  }

  async deleteAdoptionPost(id: number, sessionId: string): Promise<void> {
    await db
      .delete(adoptionPosts)
      .where(and(eq(adoptionPosts.id, id), eq(adoptionPosts.sessionId, sessionId)));
  }

  // ── Compatibility aliases ──────────────────────────────────────────────────

  async getCats(sessionId: string) { return this.getPets(sessionId); }
  async getCat(id: number) { return this.getPet(id); }
  async createCat(cat: InsertPet) { return this.createPet(cat); }
  async updateCat(id: number, cat: Partial<InsertPet>) { return this.updatePet(id, cat); }
  async deleteCat(id: number) { return this.deletePet(id); }
}

export const storage = new DatabaseStorage();
