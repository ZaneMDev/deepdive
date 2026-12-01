import { Request, Response } from 'express';
import argon2 from 'argon2';
import { z } from 'zod';
import { prisma } from '../lib/db';
import { UserSchema } from '../schemas/user.schema';
import { generateId } from '../utils/id';

export async function getUser(req: Request, res: Response) {
    const username = req.params.username as string;

    const foundUser = await prisma.user.findUnique({
        where: { username },
        select: { publicId: true, username: true, bio: true, createdAt: true },
    });

    if (!foundUser) {
        return res.status(404).json({
            error: `404 Not Found: Could not find a user with the username of '${username}'`,
        });
    }

    res.json(foundUser);
}

export async function registerUser(req: Request, res: Response) {
    const parsed = UserSchema.safeParse(req.body);

    if (!parsed.success) {
        return res.status(400).json({
            errors: z.flattenError(parsed.error).fieldErrors,
        });
    }

    const { username, email, password } = parsed.data;

    try {
        const existingUser = await prisma.user.findFirst({
            where: { OR: [{ email }, { username }] },
        });

        if (existingUser) {
            return res
                .status(409)
                .json({ error: 'Username or email is already taken.' });
        }

        const hashedPassword = await argon2.hash(password);

        const newUser = await prisma.user.create({
            data: {
                publicId: generateId(),
                email,
                username,
                password: hashedPassword,
            },
        });

        return res.status(201).json({
            message: 'User created successfully!',
            user: { publicId: newUser.publicId, username: newUser.username },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
}
