import { z } from 'zod';

export const farmFormSchema = z.object({
  name: z.string().trim().min(2).max(100),
  location: z.string().trim().min(2).max(300),
  area: z.coerce.number().positive('Area must be greater than zero.'),
  areaUnit: z.enum(['acre', 'hectare', 'bigha', 'katha']),
});

export type FarmFormInput = z.input<typeof farmFormSchema>;
export type FarmFormValues = z.output<typeof farmFormSchema>;
