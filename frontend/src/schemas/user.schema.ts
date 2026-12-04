import { z } from 'zod';

export const SignUpSchema = z.object({
    username: z
        .string()
        .trim()
        .min(1, 'Username is required.')
        .min(3, 'Username must be at least 3 characters.')
        .max(20, 'Username cannot exceed 20 characters.')
        .regex(
            /^[a-zA-Z0-9_]*$/,
            'Username can only contain letters, numbers, and underscores.',
        ),

    email: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, 'Email is required.')
        .pipe(
            z
                .email('Invalid email address.')
                .max(255, 'Email cannot exceed 255 characters.'),
        ),

    password: z
        .string()
        .min(1, 'Password is required.')
        .min(8, 'Password must be at least 8 characters.')
        .max(255, 'Password cannot exceed 255 characters.'),
});

export const LoginSchema = z.object({
    identifier: z.string().trim().min(1, 'Email or username is required.'),
    password: z.string().min(1, 'Password is required.'),
});
