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

export async function getGroups(req: Request, res: Response) {
    const search =
        typeof req.query.search === 'string'
            ? req.query.search.trim() || undefined
            : undefined;

    try {
        const groups = await prisma.group.findMany({
            where: {
                name: { contains: search },
            },
            select: {
                publicId: true,
                name: true,
                description: true,
                createdAt: true,
                _count: { select: { members: true } },
            },
            orderBy: { members: { _count: 'desc' } },
            take: 20,
        });

        return res.json({ groups });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
}

export async function getGroupByName(req: Request, res: Response) {
    const name = req.params.name as string;
    const userId = req.user ? BigInt(req.user.userId) : null;

    try {
        const group = await prisma.group.findUnique({
            where: { name },
            select: {
                publicId: true,
                name: true,
                description: true,
                createdAt: true,
                creator: {
                    select: {
                        publicId: true,
                        username: true,
                    },
                },
                _count: {
                    select: {
                        members: true,
                        posts: true,
                    },
                },
            },
        });

        if (!group) {
            return res.status(404).json({
                error: `Group '${name}' not found.`,
            });
        }

        let isMember = false;

        if (userId) {
            const membership = await prisma.groupMember.findFirst({
                where: {
                    userId,
                    group: { name },
                },
            });
            isMember = Boolean(membership);
        }

        return res.json({
            group,
            isMember,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
}
