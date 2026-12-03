import { z } from 'zod';

export const createBookingSchema = z
  .object({
    spaceId: z.string().uuid('spaceId inválido'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha debe ser YYYY-MM-DD'),
    startHour: z.number().int().min(8).max(21),
    endHour: z.number().int().min(9).max(22),
    platform: z.enum(['web', 'mobile']).optional().default('web'),
    mobileReturnUrl: z.string().optional(),
  })
  .refine((data) => data.endHour > data.startHour, {
    message: 'La hora de fin debe ser mayor a la hora de inicio',
    path: ['endHour'],
  });

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
