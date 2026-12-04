import { z } from 'zod';

/**
 * UNIT IV: FORM HANDLING & SCHEMA VALIDATION WITH ZOD
 * Defines type-safe schemas for client-side form validation before API dispatch.
 */

export const registerSchema = z
  .object({
    name: z.string().min(2, { message: 'Full name must be at least 2 characters long' }),
    email: z.string().email({ message: 'Please enter a valid academic/personal email address' }),
    phone: z
      .string()
      .min(10, { message: 'Phone number must be at least 10 digits' })
      .regex(/^[0-9+\s-]+$/, { message: 'Phone number can only contain digits, spaces, and dashes' }),
    password: z.string().min(6, { message: 'Password must be at least 6 characters long' }),
    confirmPassword: z.string(),
    role: z.enum(['customer', 'admin']).default('customer'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address' }),
  password: z.string().min(1, { message: 'Password is required' }),
});

export const plannerCheckoutSchema = z.object({
  deliverySlot: z.enum(['6:00 AM - 8:00 AM', '8:00 AM - 10:00 AM', '5:00 PM - 7:00 PM']),
  startDate: z.string().min(1, { message: 'Please select your preferred start date' }),
  deliveryAddress: z.string().min(8, { message: 'Please provide full delivery address (e.g. Hostel/Block/Room)' }),
  contactPhone: z.string().min(10, { message: 'Contact phone must be at least 10 digits' }),
  paymentMethod: z.enum(['wallet', 'upi', 'card', 'cod']).default('wallet'),
});

export const juiceAdminSchema = z.object({
  name: z.string().min(3, { message: 'Juice name must be at least 3 characters' }),
  tagline: z.string().optional(),
  category: z.enum(['Detox Greens', 'Immunity Citrus', 'Energy Boosters', 'Pure Fruit', 'Protein & Recovery']),
  description: z.string().min(10, { message: 'Description must be at least 10 characters' }),
  basePrice: z.number().min(30, { message: 'Base price must be at least ₹30' }),
  image: z.string().url({ message: 'Image must be a valid URL' }),
  ingredients: z.string().min(3, { message: 'Enter comma-separated ingredients' }),
});
