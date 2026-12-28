import { z } from 'zod';

export const UserSchema = z.object({
    username: z
        .string()
        .trim()
        .min(1, 'Username is required.')
        .min(3, 'Username must be at least 3 characters.')
        .max(16, 'Username cannot exceed 16 characters.')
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

    bio: z
        .string()
        .trim()
        .max(160, 'Bio cannot exceed 160 characters.')
        .nullable()
        .optional(),
});

export const SignUpSchema = UserSchema.pick({
    username: true,
    email: true,
    password: true,
});

export const LoginSchema = z.object({
    identifier: z.string().trim().min(1, 'Email or username is required.'),
    password: z.string().min(1, 'Password is required.'),
});

export type UserInput = z.infer<typeof UserSchema>;
export type SignUpInput = z.infer<typeof SignUpSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
