import { z } from 'zod';

export const cropRecommendationFormSchema = z.object({
  location: z.string().trim().min(1, 'Enter the field location.'),
  fieldArea: z.coerce
    .number()
    .positive('Field area must be greater than zero.'),
  soilType: z.string().trim().min(1, 'Enter the soil type.'),
  soilPh: z.coerce.number().min(0).max(14, 'Soil pH must be between 0 and 14.'),
  nitrogen: z.coerce.number().nonnegative(),
  phosphorus: z.coerce.number().nonnegative(),
  potassium: z.coerce.number().nonnegative(),
  averageTemperature: z.coerce.number(),
  annualRainfall: z.coerce.number().nonnegative(),
});

export type CropRecommendationFormInput = z.input<
  typeof cropRecommendationFormSchema
>;
export type CropRecommendationFormValues = z.output<
  typeof cropRecommendationFormSchema
>;
