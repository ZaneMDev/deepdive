import { z } from 'zod';

export const GroupSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, 'Group name is required.')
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

export const GroupMemberSchema = z.object({
    groupPublicId: z.string().trim().length(12, 'Invalid group ID.'),
});

export type GroupInput = z.infer<typeof GroupSchema>;
export type GroupMemberInput = z.infer<typeof GroupMemberSchema>;
