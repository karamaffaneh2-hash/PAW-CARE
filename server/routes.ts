import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertPetSchema, insertReminderSchema, insertAdoptionPostSchema } from "@shared/schema";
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
    next();
  });

  // --- AI ROUTES ---
  app.post(api.ai.chat.path, async (req, res) => {
    try {
      const { message, petContext, image } = api.ai.chat.input.parse(req.body);
      
      let systemPrompt = "You are a helpful pet care assistant. Provide clear, friendly, and practical advice for pet owners.";
      if (petContext) {
        systemPrompt += ` You are helping with a ${petContext.type || 'pet'} named ${petContext.name || "the pet"}.`;
        if (petContext.breed) systemPrompt += ` Breed: ${petContext.breed}.`;
        if (petContext.age) systemPrompt += ` Age: ${petContext.age} months.`;
        if (petContext.weight) systemPrompt += ` Weight: ${petContext.weight} kg.`;
      }
      systemPrompt += " If asked about feeding amounts, use the provided weight to give a specific estimate based on standard requirements for the specific animal type.";

      const userContent: any[] = [{ type: "text", text: message }];
      if (image) {
        userContent.push({
          type: "image_url",
          image_url: { url: image }
        });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent as any }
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

  // --- PET ROUTES ---

  app.get(api.pets.list.path, async (req, res) => {
    const pets = await storage.getPets(req.sessionID);
    res.json(pets);
  });

  app.get(api.pets.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const pet = await storage.getPet(id);
    
    if (!pet || pet.sessionId !== req.sessionID) {
      return res.status(404).json({ message: "Pet not found" });
    }
    
    res.json(pet);
  });

  app.post(api.pets.create.path, async (req, res) => {
    try {
      const input = api.pets.create.input.parse(req.body);
      const pet = await storage.createPet({
        ...input,
        sessionId: req.sessionID,
      });
      res.status(201).json(pet);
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

  app.put(api.pets.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const existingPet = await storage.getPet(id);
      
      if (!existingPet || existingPet.sessionId !== req.sessionID) {
        return res.status(404).json({ message: "Pet not found" });
      }

      const input = api.pets.update.input.parse(req.body);
      const updatedPet = await storage.updatePet(id, input);
      res.json(updatedPet);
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

  app.delete(api.pets.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    const existingPet = await storage.getPet(id);
    
    if (!existingPet || existingPet.sessionId !== req.sessionID) {
      return res.status(404).json({ message: "Pet not found" });
    }

    await storage.deletePet(id);
    res.status(204).send();
  });

  // --- REMINDER ROUTES ---

  app.get(api.reminders.list.path, async (req, res) => {
    const petId = Number(req.params.petId);
    
    const pet = await storage.getPet(petId);
    if (!pet || pet.sessionId !== req.sessionID) {
      return res.status(404).json({ message: "Pet not found" });
    }

    const reminders = await storage.getReminders(petId);
    res.json(reminders);
  });

  app.post(api.reminders.create.path, async (req, res) => {
    try {
      const petId = Number(req.params.petId);
      
      const pet = await storage.getPet(petId);
      if (!pet || pet.sessionId !== req.sessionID) {
        return res.status(404).json({ message: "Pet not found" });
      }

      const input = api.reminders.create.input.parse(req.body);
      const reminder = await storage.createReminder({
        ...input,
        petId,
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
      
      const pet = await storage.getPet(existingReminder.petId);
      if (!pet || pet.sessionId !== req.sessionID) {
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
    
    const pet = await storage.getPet(existingReminder.petId);
    if (!pet || pet.sessionId !== req.sessionID) {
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
    
    const pet = await storage.getPet(existingReminder.petId);
    if (!pet || pet.sessionId !== req.sessionID) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    const { completed } = req.body;
    const updatedReminder = await storage.updateReminder(id, { completed });
    res.json(updatedReminder);
  });

  // --- ADOPTION POST ROUTES ---

  app.get("/api/adoption", async (req, res) => {
    const posts = await storage.getAdoptionPosts();
    res.json(posts);
  });

  app.post("/api/adoption", async (req, res) => {
    try {
      const input = insertAdoptionPostSchema.omit({ sessionId: true }).parse(req.body);
      const post = await storage.createAdoptionPost({
        ...input,
        sessionId: req.sessionID,
      });
      res.status(201).json(post);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch("/api/adoption/:id/like", async (req, res) => {
    const id = Number(req.params.id);
    const post = await storage.likeAdoptionPost(id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  });

  app.delete("/api/adoption/:id", async (req, res) => {
    const id = Number(req.params.id);
    await storage.deleteAdoptionPost(id, req.sessionID);
    res.status(204).send();
  });

  return httpServer;
}
