import { z } from 'zod';

export const PostSchema = z.object({
    groupPublicId: z.string().trim().length(12, 'Invalid group ID.'),

    title: z
        .string()
        .trim()
        .min(1, 'Title is required.')
        .min(3, 'Title must be at least 3 characters.')
        .max(64, 'Title cannot exceed 64 characters.'),

    body: z
        .string()
        .trim()
        .max(640, 'Body cannot exceed 640 characters.')
        .nullable()
        .optional(),
});

export type PostInput = z.infer<typeof PostSchema>;
