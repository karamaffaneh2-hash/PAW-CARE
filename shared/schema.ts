import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const pets = pgTable("pets", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  type: text("type").notNull().default("cat"),
  name: text("name").notNull(),
  age: integer("age").notNull().default(0),
  weight: text("weight").notNull(),
  breed: text("breed"),
  image: text("image"),
});

export const cats = pets; // Alias

export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  petId: integer("pet_id").notNull(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  time: text("time"),
  date: timestamp("date"),
  completed: boolean("completed").default(false),
  frequency: text("frequency").default("once"),
  sound: text("sound").default("bells"),
});

export const adoptionPosts = pgTable("adoption_posts", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  posterName: text("poster_name").notNull(),
  petName: text("pet_name").notNull(),
  petType: text("pet_type").notNull().default("cat"),
  breed: text("breed"),
  ageText: text("age_text").notNull(),
  location: text("location").notNull(),
  description: text("description").notNull(),
  contactPhone: text("contact_phone").notNull(),
  emoji: text("emoji").notNull().default("🐾"),
  photo: text("photo"),
  likes: integer("likes").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// ── Insert schemas ──────────────────────────────────────────────────────────
export const insertPetSchema = createInsertSchema(pets).omit({ id: true });
export const insertCatSchema = insertPetSchema; // Alias

export const insertReminderSchema = createInsertSchema(reminders).omit({ id: true });

export const insertAdoptionPostSchema = createInsertSchema(adoptionPosts).omit({
  id: true,
  likes: true,
  createdAt: true,
});

export * from "./models/chat";

// ── Select types ────────────────────────────────────────────────────────────
export type Pet = typeof pets.$inferSelect;
export type Cat = Pet; // Alias
export type Reminder = typeof reminders.$inferSelect;
export type AdoptionPost = typeof adoptionPosts.$inferSelect;

// ── Insert types ────────────────────────────────────────────────────────────
export type InsertPet = z.infer<typeof insertPetSchema>;
export type InsertCat = InsertPet; // Alias
export type InsertReminder = z.infer<typeof insertReminderSchema>;
export type InsertAdoptionPost = z.infer<typeof insertAdoptionPostSchema>;

// ── Request types ───────────────────────────────────────────────────────────
export type CreatePetRequest = Omit<InsertPet, "sessionId">;
export type CreateCatRequest = CreatePetRequest; // Alias
export type UpdatePetRequest = Partial<CreatePetRequest>;
export type UpdateCatRequest = UpdatePetRequest; // Alias

export type CreateReminderRequest = Omit<InsertReminder, "petId"> & { petId: number };
export type UpdateReminderRequest = Partial<CreateReminderRequest>;

export type CreateAdoptionPostRequest = Omit<InsertAdoptionPost, "sessionId">;
