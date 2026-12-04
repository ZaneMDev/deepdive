import { Request, Response } from 'express';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/db';
import { LoginSchema, UserSchema } from '../schemas/user.schema';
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

export async function loginUser(req: Request, res: Response) {
    const parsed = LoginSchema.safeParse(req.body);

    if (!parsed.success) {
        return res.status(400).json({
            errors: z.flattenError(parsed.error).fieldErrors,
        });
    }

    const { identifier, password } = parsed.data;

    try {
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: identifier.toLowerCase() },
                    { username: identifier },
                ],
            },
        });

        if (!user) {
            return res.status(401).json({
                error: 'Incorrect email/username or password.',
            });
        }

        const isValidPassword = await argon2.verify(user.password, password);

        if (!isValidPassword) {
            return res.status(401).json({
                error: 'Incorrect email/username or password.',
            });
        }

        const token = jwt.sign(
            {
                userId: user.id.toString(),
                publicId: user.publicId,
                username: user.username,
            },
            process.env.JWT_SECRET!,
            { expiresIn: '7d' },
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
        });

        return res.json({
            message: 'Logged in successfully!',
            user: {
                publicId: user.publicId,
                username: user.username,
                bio: user.bio,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
}

export function logoutUser(_req: Request, res: Response) {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
    });

    return res.json({ message: 'Logged out successfully.' });
}

export async function getMe(req: Request, res: Response) {
    try {
        const user = await prisma.user.findUnique({
            where: { publicId: req.user!.publicId },
            select: {
                publicId: true,
                username: true,
                email: true,
                bio: true,
                createdAt: true,
            },
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        return res.json({ user });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
}
