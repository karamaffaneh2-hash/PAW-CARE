import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertCatSchema, insertReminderSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Middleware to ensure session ID exists
  app.use((req, res, next) => {
    if (!req.sessionID) {
      // Should handle session generation if not present, but express-session handles this
    }
    next();
  });

  // --- CAT ROUTES ---

  app.get(api.cats.list.path, async (req, res) => {
    const cats = await storage.getCats(req.sessionID);
    res.json(cats);
  });

  app.get(api.cats.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const cat = await storage.getCat(id);
    
    if (!cat) {
      return res.status(404).json({ message: "Cat not found" });
    }
    
    // Security check: Ensure cat belongs to session (basic privacy)
    if (cat.sessionId !== req.sessionID) {
      return res.status(404).json({ message: "Cat not found" });
    }
    
    res.json(cat);
  });

  app.post(api.cats.create.path, async (req, res) => {
    try {
      const input = api.cats.create.input.parse(req.body);
      const cat = await storage.createCat({
        ...input,
        sessionId: req.sessionID,
      });
      res.status(201).json(cat);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.cats.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const existingCat = await storage.getCat(id);
      
      if (!existingCat || existingCat.sessionId !== req.sessionID) {
        return res.status(404).json({ message: "Cat not found" });
      }

      const input = api.cats.update.input.parse(req.body);
      const updatedCat = await storage.updateCat(id, input);
      res.json(updatedCat);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.cats.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    const existingCat = await storage.getCat(id);
    
    if (!existingCat || existingCat.sessionId !== req.sessionID) {
      return res.status(404).json({ message: "Cat not found" });
    }

    await storage.deleteCat(id);
    res.status(204).send();
  });

  // --- REMINDER ROUTES ---

  app.get(api.reminders.list.path, async (req, res) => {
    const catId = Number(req.params.catId);
    
    // Check if cat belongs to session
    const cat = await storage.getCat(catId);
    if (!cat || cat.sessionId !== req.sessionID) {
      return res.status(404).json({ message: "Cat not found" });
    }

    const reminders = await storage.getReminders(catId);
    res.json(reminders);
  });

  app.post(api.reminders.create.path, async (req, res) => {
    try {
      const catId = Number(req.params.catId);
      
      // Check if cat belongs to session
      const cat = await storage.getCat(catId);
      if (!cat || cat.sessionId !== req.sessionID) {
        return res.status(404).json({ message: "Cat not found" });
      }

      const input = api.reminders.create.input.parse(req.body);
      const reminder = await storage.createReminder({
        ...input,
        catId,
      });
      res.status(201).json(reminder);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.reminders.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const existingReminder = await storage.getReminder(id);
      
      if (!existingReminder) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      
      // Verify ownership via cat
      const cat = await storage.getCat(existingReminder.catId);
      if (!cat || cat.sessionId !== req.sessionID) {
        return res.status(404).json({ message: "Reminder not found" });
      }

      const input = api.reminders.update.input.parse(req.body);
      const updatedReminder = await storage.updateReminder(id, input);
      res.json(updatedReminder);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.reminders.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    const existingReminder = await storage.getReminder(id);
    
    if (!existingReminder) {
      return res.status(404).json({ message: "Reminder not found" });
    }
    
    // Verify ownership via cat
    const cat = await storage.getCat(existingReminder.catId);
    if (!cat || cat.sessionId !== req.sessionID) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    await storage.deleteReminder(id);
    res.status(204).send();
  });
  
  app.patch(api.reminders.toggleComplete.path, async (req, res) => {
    const id = Number(req.params.id);
    const existingReminder = await storage.getReminder(id);
    
    if (!existingReminder) {
      return res.status(404).json({ message: "Reminder not found" });
    }
    
    // Verify ownership via cat
    const cat = await storage.getCat(existingReminder.catId);
    if (!cat || cat.sessionId !== req.sessionID) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    const { completed } = req.body;
    const updatedReminder = await storage.updateReminder(id, { completed });
    res.json(updatedReminder);
  });

  // Seed data if empty
  const allCats = await storage.getCats(""); 
  if (allCats.length === 0) {
    const seedSession = "seed-session-" + Math.random().toString(36).substring(7);
    const cat = await storage.createCat({
      name: "Luna",
      age: 24, // 2 years
      weight: "4.5",
      breed: "Tabby",
      sessionId: seedSession,
    });
    
    await storage.createReminder({
      catId: cat.id,
      type: "feeding",
      title: "Morning Breakfast",
      time: "08:00",
      frequency: "daily",
    });

    await storage.createReminder({
      catId: cat.id,
      type: "vaccine",
      title: "Rabies Booster",
      date: new Date(2026, 5, 15),
      frequency: "once",
    });
  }
  
  return httpServer;
}

async function seedDatabase() {
  // We'll use a special session ID for the seed data or just check if any cats exist
  // Since session IDs are ephemeral, we'll check if any cats exist at all
}
