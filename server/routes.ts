import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Integrations
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);

  // Protected API Routes
  
  // Goals
  app.get(api.goals.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const goals = await storage.getGoals(userId);
    res.json(goals);
  });

  app.post(api.goals.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.goals.create.input.parse({ ...req.body, userId });
      const goal = await storage.createGoal(input);
      res.status(201).json(goal);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put(api.goals.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.goals.update.input.parse(req.body);
      const goal = await storage.getGoal(id);
      
      if (!goal || goal.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Goal not found" });
      }

      const updated = await storage.updateGoal(id, input);
      res.json(updated);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.goals.delete.path, isAuthenticated, async (req: any, res) => {
    const id = parseInt(req.params.id);
    const goal = await storage.getGoal(id);
      
    if (!goal || goal.userId !== req.user.claims.sub) {
      return res.status(404).json({ message: "Goal not found" });
    }

    await storage.deleteGoal(id);
    res.status(204).send();
  });

  // Daily Entries
  app.get(api.daily.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const date = req.params.date;
    const entry = await storage.getDailyEntry(userId, date);
    
    if (!entry) {
      return res.status(404).json({ message: "Entry not found" });
    }
    res.json(entry);
  });

  app.post(api.daily.upsert.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.daily.upsert.input.parse({ ...req.body, userId });
      const entry = await storage.upsertDailyEntry(input);
      res.json(entry);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // AI Plan Generation
  app.post(api.ai.generatePlan.path, isAuthenticated, async (req: any, res) => {
    try {
      const { date, goals, mood } = req.body;
      
      const prompt = `
        You are a futuristic LifeOS AI. 
        Create a daily plan for ${date}.
        User's Mood: ${mood || 'Neutral'}/10.
        Focus Goals: ${goals.join(', ') || 'General productivity'}.
        
        Format the response as a concise, actionable list of tasks and a motivational quote.
        Use a robotic but encouraging tone.
      `;

      const completion = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "system", content: prompt }],
        max_completion_tokens: 500,
      });

      const plan = completion.choices[0].message.content || "Could not generate plan.";
      res.json({ plan });

    } catch (err) {
      console.error("AI Error:", err);
      res.status(500).json({ message: "Failed to generate AI plan" });
    }
  });

  return httpServer;
}
