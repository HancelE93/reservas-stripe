import { z } from 'zod';

export const createSpaceSchema = z.object({
  name: z.string().min(3),
  category: z.string().min(2),
  description: z.string().min(10),
  pricePerHourCents: z.number().int().positive(),
  capacity: z.number().int().positive(),
  location: z.string().min(2),
  imageUrl: z.string().url(),
});

export const availabilityQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha debe ser YYYY-MM-DD'),
});

export type CreateSpaceInput = z.infer<typeof createSpaceSchema>;
