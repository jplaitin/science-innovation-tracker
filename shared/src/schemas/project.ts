import { z } from "zod";

export const projectCategorySchema = z.enum([
  "climate",
  "energy",
  "health",
  "space",
  "materials",
  "other",
]);

export const projectStatusSchema = z.enum([
  "proposed",
  "active",
  "completed",
]);

export const projectSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  category: projectCategorySchema,
  status: projectStatusSchema,
  leadOrganization: z.string().trim().min(1),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type Project = z.infer<typeof projectSchema>;