import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const pets = pgTable("pets", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  type: text("type").notNull().default("cat"), // 'cat', 'dog', 'bird'
  name: text("name").notNull(),
  age: integer("age").notNull().default(0), // Total months
  weight: text("weight").notNull(), // Storing as text to allow flexible input, parsed as float for calc
  breed: text("breed"),
  image: text("image"),
});

export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  petId: integer("pet_id").notNull(),
  type: text("type").notNull(), // 'feeding', 'water', 'vaccine', 'deworming', 'bathing', 'vet', 'other'
  title: text("title").notNull(),
  time: text("time"), // "08:00" 24h format
  date: timestamp("date"), // ISO date for one-off events
  completed: boolean("completed").default(false),
  frequency: text("frequency").default("once"), // 'daily', 'weekly', 'monthly', 'yearly', 'once'
});

export const insertPetSchema = createInsertSchema(pets).omit({ id: true });
export const insertReminderSchema = createInsertSchema(reminders).omit({ id: true });

export * from "./models/chat";

export type Pet = typeof pets.$inferSelect;
export type InsertPet = z.infer<typeof insertPetSchema>;
export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = z.infer<typeof insertReminderSchema>;

// Request Types
export type CreatePetRequest = Omit<InsertPet, "sessionId">; // sessionId handled by backend
export type UpdatePetRequest = Partial<CreatePetRequest>;

export type CreateReminderRequest = Omit<InsertReminder, "petId"> & { petId: number };
export type UpdateReminderRequest = Partial<CreateReminderRequest>;
