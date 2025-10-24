import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const fieldTypeEnum = z.enum(["text", "select", "checkbox"]);
export type FieldType = z.infer<typeof fieldTypeEnum>;

export const formFieldSchema = z.object({
  id: z.string(),
  type: fieldTypeEnum,
  label: z.string().min(1, "Field label is required"),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional(),
});

export type FormField = z.infer<typeof formFieldSchema>;

export const forms = pgTable("forms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  fields: jsonb("fields").$type<FormField[]>().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertFormSchema = createInsertSchema(forms, {
  title: z.string().min(1, "Form title is required"),
  description: z.string().optional(),
  fields: z.array(formFieldSchema).min(1, "Form must have at least one field"),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertForm = z.infer<typeof insertFormSchema>;
export type Form = typeof forms.$inferSelect;

export const responses = pgTable("responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  formId: varchar("form_id").notNull(),
  data: jsonb("data").$type<Record<string, any>>().notNull(),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

export const insertResponseSchema = createInsertSchema(responses, {
  formId: z.string(),
  data: z.record(z.any()),
}).omit({
  id: true,
  submittedAt: true,
});

export type InsertResponse = z.infer<typeof insertResponseSchema>;
export type Response = typeof responses.$inferSelect;
