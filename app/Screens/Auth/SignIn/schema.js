import { z } from 'zod';

/**
 * Sign In Form Schema & Validation
 * Zod Schema for robust form validation
 */
export const signInSchema = z.object({
    email: z
        .string()
        .min(1, 'Please enter your email address')
        .email('Please enter a valid email address'),
    password: z
        .string()
        .min(1, 'Please enter your password'),
});
