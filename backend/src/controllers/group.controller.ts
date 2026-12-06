import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/db';
import { GroupSchema } from '../schemas/group.schema';
import { generateId } from '../utils/id';

export async function createGroup(req: Request, res: Response) {
    const parsed = GroupSchema.safeParse(req.body);

    if (!parsed.success) {
        return res.status(400).json({
            errors: z.flattenError(parsed.error).fieldErrors,
        });
    }

    const { name, description } = parsed.data;
    const userId = BigInt(req.user!.userId);

    try {
        const existingGroup = await prisma.group.findUnique({
            where: { name },
        });

        if (existingGroup) {
            return res
                .status(409)
                .json({ error: 'A group with that name already exists.' });
        }

        const group = await prisma.group.create({
            data: {
                publicId: generateId(),
                name,
                description: description || null,
                creatorId: userId,
                members: {
                    create: { userId },
                },
            },
            select: {
                publicId: true,
                name: true,
                description: true,
                createdAt: true,
            },
        });

        return res.status(201).json({
            message: 'Group created successfully!',
            group,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
}
