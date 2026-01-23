import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const pets = pgTable("pets", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  type: text("type").notNull().default("cat"), // 'cat', 'dog', 'bird', 'rabbit', 'hamster'
  name: text("name").notNull(),
  age: integer("age").notNull().default(0), // Total months
  weight: text("weight").notNull(), // Storing as text to allow flexible input, parsed as float for calc
  breed: text("breed"),
  image: text("image"),
});

// Alias for transition period
export const cats = pets;

export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  petId: integer("pet_id").notNull(),
  type: text("type").notNull(), // 'feeding', 'water', 'vaccine', 'deworming', 'bathing', 'vet', 'other'
  title: text("title").notNull(),
  time: text("time"), // "08:00" 24h format
  date: timestamp("date"), // ISO date for one-off events
  completed: boolean("completed").default(false),
  frequency: text("frequency").default("once"), // 'daily', 'weekly', 'monthly', 'yearly', 'once'
  sound: text("sound").default("bells"),
});

export const insertPetSchema = createInsertSchema(pets).omit({ id: true });
export const insertCatSchema = insertPetSchema; // Alias

export const insertReminderSchema = createInsertSchema(reminders).omit({ id: true });

export * from "./models/chat";

export type Pet = typeof pets.$inferSelect;
export type Cat = Pet; // Alias

export type InsertPet = z.infer<typeof insertPetSchema>;
export type InsertCat = InsertPet; // Alias

export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = z.infer<typeof insertReminderSchema>;

// Request Types
export type CreatePetRequest = Omit<InsertPet, "sessionId">; // sessionId handled by backend
export type CreateCatRequest = CreatePetRequest; // Alias

export type UpdatePetRequest = Partial<CreatePetRequest>;
export type UpdateCatRequest = UpdatePetRequest; // Alias

export type CreateReminderRequest = Omit<InsertReminder, "petId"> & { petId: number };
export type UpdateReminderRequest = Partial<CreateReminderRequest>;
