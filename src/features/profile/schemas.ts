import { z } from 'zod';

const optionalText = (minLength?: number, maxLength?: number) =>
  z
    .string()
    .trim()
    .transform((value) => (value.length === 0 ? undefined : value))
    .refine(
      (value) =>
        value === undefined ||
        minLength === undefined ||
        value.length >= minLength,
      `Enter at least ${minLength ?? 0} characters.`
    )
    .refine(
      (value) =>
        value === undefined ||
        maxLength === undefined ||
        value.length <= maxLength,
      `Enter no more than ${maxLength ?? 0} characters.`
    );

export const profileFormSchema = z.object({
  firstName: optionalText(2, 50),
  lastName: optionalText(2, 50),
  phone: z
    .string()
    .trim()
    .transform((value) => (value.length === 0 ? undefined : value))
    .refine(
      (value) => value === undefined || /^01\d{9}$/.test(value),
      'Enter a valid Bangladeshi phone number (01 followed by 9 digits).'
    ),
  address: optionalText(5, 300),
  avatar: z
    .string()
    .trim()
    .transform((value) => (value.length === 0 ? undefined : value))
    .refine(
      (value) => value === undefined || z.url().safeParse(value).success,
      'Enter a valid image URL.'
    ),
});

export type ProfileFormInput = z.input<typeof profileFormSchema>;
export type ProfileFormValues = z.output<typeof profileFormSchema>;
