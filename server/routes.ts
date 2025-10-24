import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertFormSchema, insertResponseSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/forms", async (req, res) => {
    try {
      const forms = await storage.getAllForms();
      res.json(forms);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch forms" });
    }
  });

  app.get("/api/forms/:id", async (req, res) => {
    try {
      const form = await storage.getForm(req.params.id);
      if (!form) {
        return res.status(404).json({ message: "Form not found" });
      }
      res.json(form);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch form" });
    }
  });

  app.post("/api/forms", async (req, res) => {
    try {
      const validatedData = insertFormSchema.parse(req.body);
      const form = await storage.createForm(validatedData);
      res.status(201).json(form);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid form data" });
    }
  });

  app.patch("/api/forms/:id", async (req, res) => {
    try {
      const validatedData = insertFormSchema.parse(req.body);
      const form = await storage.updateForm(req.params.id, validatedData);
      if (!form) {
        return res.status(404).json({ message: "Form not found" });
      }
      res.json(form);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid form data" });
    }
  });

  app.delete("/api/forms/:id", async (req, res) => {
    try {
      await storage.deleteForm(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete form" });
    }
  });

  app.get("/api/responses", async (req, res) => {
    try {
      const responses = await storage.getAllResponses();
      res.json(responses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch responses" });
    }
  });

  app.get("/api/responses/form/:formId", async (req, res) => {
    try {
      const responses = await storage.getResponsesByFormId(req.params.formId);
      res.json(responses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch responses" });
    }
  });

  app.post("/api/responses", async (req, res) => {
    try {
      const validatedData = insertResponseSchema.parse(req.body);
      
      const form = await storage.getForm(validatedData.formId);
      if (!form) {
        return res.status(404).json({ message: "Form not found" });
      }

      const requiredFields = form.fields.filter((f) => f.required);
      const missingFields = requiredFields.filter((f) => {
        const value = validatedData.data[f.id];
        return value === undefined || value === "" || value === false;
      });

      if (missingFields.length > 0) {
        return res.status(400).json({
          message: `Missing required fields: ${missingFields.map((f) => f.label).join(", ")}`,
        });
      }

      const response = await storage.createResponse(validatedData);
      res.status(201).json(response);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid response data" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
