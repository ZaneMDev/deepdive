import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthPayload {
    userId: string;
    publicId: string;
    username: string;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthPayload;
        }
    }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({ error: 'Authentication required.' });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET!,
        ) as AuthPayload;

        req.user = decoded;
        next();
    } catch {
        return res.status(401).json({ error: 'Invalid or expired session.' });
    }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
    const token = req.cookies?.token;

    if (token) {
        try {
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET!,
            ) as AuthPayload;
            req.user = decoded;
        } catch {}
    }

    next();
}
