import { z } from 'zod';

export const GroupSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, 'Group name must be at least 3 characters.')
        .max(20, 'Group name cannot exceed 20 characters.')
        .regex(
            /^[a-zA-Z0-9_]+$/,
            'Group name can only contain letters, numbers, and underscores.',
        ),

    description: z
        .string()
        .trim()
        .max(480, 'Description cannot exceed 480 characters.')
        .nullable()
        .optional(),
});

export type Group = z.infer<typeof GroupSchema>;
