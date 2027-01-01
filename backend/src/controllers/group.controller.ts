import { GroupSchema } from '@deepdive/shared';
import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/db';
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
        const matches = await prisma.group.findMany({
            where: search ? { name: { contains: search } } : undefined,
            select: {
                publicId: true,
                name: true,
                description: true,
                createdAt: true,
                _count: { select: { members: true } },
            },
            orderBy: { members: { _count: 'desc' } },
            take: search ? 50 : 20,
        });

        const groups = search
            ? matches
                  .sort((a, b) => {
                      const q = search.toLowerCase();
                      const aStarts = a.name.toLowerCase().startsWith(q);
                      const bStarts = b.name.toLowerCase().startsWith(q);
                      return Number(bStarts) - Number(aStarts);
                  })
                  .slice(0, 20)
            : matches;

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

export async function joinGroup(req: Request, res: Response) {
    const name = req.params.name as string;
    const userId = BigInt(req.user!.userId);

    try {
        const group = await prisma.group.findUnique({
            where: { name },
            select: { id: true },
        });

        if (!group) {
            return res
                .status(404)
                .json({ error: `Group '${name}' not found.` });
        }

        const existingMember = await prisma.groupMember.findUnique({
            where: {
                userId_groupId: {
                    userId,
                    groupId: group.id,
                },
            },
        });

        if (existingMember) {
            return res
                .status(409)
                .json({ error: 'You are already a member of this group.' });
        }

        await prisma.groupMember.create({
            data: {
                userId,
                groupId: group.id,
            },
        });

        return res.status(201).json({ message: `Joined ${name}!` });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
}

export async function leaveGroup(req: Request, res: Response) {
    const name = req.params.name as string;
    const userId = BigInt(req.user!.userId);

    try {
        const group = await prisma.group.findUnique({
            where: { name },
            select: { id: true, creatorId: true },
        });

        if (!group) {
            return res
                .status(404)
                .json({ error: `Group '${name}' not found.` });
        }

        if (group.creatorId === userId) {
            return res.status(400).json({
                error: 'Group creators cannot leave their own group.',
            });
        }

        const existingMember = await prisma.groupMember.findUnique({
            where: {
                userId_groupId: {
                    userId,
                    groupId: group.id,
                },
            },
        });

        if (!existingMember) {
            return res
                .status(400)
                .json({ error: 'You are not a member of this group.' });
        }

        await prisma.groupMember.delete({
            where: {
                userId_groupId: {
                    userId,
                    groupId: group.id,
                },
            },
        });

        return res.json({ message: `Left ${name}.` });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
}

export async function getMyGroups(req: Request, res: Response) {
    const userId = BigInt(req.user!.userId);

    try {
        const memberships = await prisma.groupMember.findMany({
            where: { userId },
            select: {
                group: {
                    select: {
                        publicId: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                group: { name: 'asc' },
            },
        });

        const groups = memberships.map((m) => m.group);

        return res.json({ groups });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
}
