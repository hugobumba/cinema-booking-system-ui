import { z } from 'zod'

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  // Keep validation lightweight for dev seeds like admin@mail.
  .regex(/^[^\s@]+@[^\s@]+$/, 'Please enter a valid email address')

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, 'Password is required')
    .refine((value) => value.trim().length > 0, {
      message: 'Password is required',
    }),
})

export const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: emailSchema,
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters long')
    .refine((value) => value.trim().length > 0, {
      message: 'Password must be at least 6 characters long',
    }),
})

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
