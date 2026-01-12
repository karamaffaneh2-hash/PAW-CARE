import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertCatSchema, insertReminderSchema } from "@shared/schema";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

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

  // --- AI ROUTES ---
  app.post(api.ai.chat.path, async (req, res) => {
    try {
      const { message, catContext } = api.ai.chat.input.parse(req.body);
      
      let systemPrompt = "You are a helpful cat care assistant. Provide clear, friendly, and practical advice for cat owners.";
      if (catContext) {
        systemPrompt += ` You are helping with a cat named ${catContext.name || "the cat"}.`;
        if (catContext.breed) systemPrompt += ` Breed: ${catContext.breed}.`;
        if (catContext.age) systemPrompt += ` Age: ${catContext.age} months.`;
        if (catContext.weight) systemPrompt += ` Weight: ${catContext.weight} kg.`;
      }
      systemPrompt += " If asked about feeding amounts, use the provided weight to give a specific estimate based on standard RER (Resting Energy Requirement) = 70 * (weight_kg ^ 0.75) and maintenance factors (1.2 for neutered adult, 1.4 for active adult).";

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
        max_completion_tokens: 1024,
      });

      const reply = response.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response.";
      res.json({ reply });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error("AI Error:", err);
      res.status(500).json({ message: "Failed to get AI response" });
    }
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
