import { z } from "zod";

const httpUrlSchema = z
  .string()
  .trim()
  .pipe(z.url({ protocol: /^https?$/ }));

export const newsItemSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  articleUrl: httpUrlSchema,
  discussionUrl: httpUrlSchema,
  publishedAt: z.iso.datetime(),
});

export type NewsItem = z.infer<typeof newsItemSchema>;
