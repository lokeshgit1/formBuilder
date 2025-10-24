import { type Form, type InsertForm, type Response, type InsertResponse } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getAllForms(): Promise<Form[]>;
  getForm(id: string): Promise<Form | undefined>;
  createForm(form: InsertForm): Promise<Form>;
  updateForm(id: string, form: InsertForm): Promise<Form | undefined>;
  deleteForm(id: string): Promise<void>;
  
  getAllResponses(): Promise<Response[]>;
  getResponsesByFormId(formId: string): Promise<Response[]>;
  createResponse(response: InsertResponse): Promise<Response>;
}

export class MemStorage implements IStorage {
  private forms: Map<string, Form>;
  private responses: Map<string, Response>;

  constructor() {
    this.forms = new Map();
    this.responses = new Map();
  }

  async getAllForms(): Promise<Form[]> {
    return Array.from(this.forms.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getForm(id: string): Promise<Form | undefined> {
    return this.forms.get(id);
  }

  async createForm(insertForm: InsertForm): Promise<Form> {
    const id = randomUUID();
    const now = new Date();
    const form: Form = {
      ...insertForm,
      id,
      description: insertForm.description || null,
      createdAt: now,
      updatedAt: now,
    };
    this.forms.set(id, form);
    return form;
  }

  async updateForm(id: string, insertForm: InsertForm): Promise<Form | undefined> {
    const existingForm = this.forms.get(id);
    if (!existingForm) {
      return undefined;
    }
    const updatedForm: Form = {
      ...insertForm,
      id,
      description: insertForm.description || null,
      createdAt: existingForm.createdAt,
      updatedAt: new Date(),
    };
    this.forms.set(id, updatedForm);
    return updatedForm;
  }

  async deleteForm(id: string): Promise<void> {
    this.forms.delete(id);
    Array.from(this.responses.values())
      .filter((r) => r.formId === id)
      .forEach((r) => this.responses.delete(r.id));
  }

  async getAllResponses(): Promise<Response[]> {
    return Array.from(this.responses.values()).sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
  }

  async getResponsesByFormId(formId: string): Promise<Response[]> {
    return Array.from(this.responses.values())
      .filter((r) => r.formId === formId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }

  async createResponse(insertResponse: InsertResponse): Promise<Response> {
    const id = randomUUID();
    const response: Response = {
      ...insertResponse,
      id,
      submittedAt: new Date(),
    };
    this.responses.set(id, response);
    return response;
  }
}

export const storage = new MemStorage();
