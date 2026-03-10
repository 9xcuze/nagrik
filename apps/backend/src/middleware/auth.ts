import { Request, Response, NextFunction } from 'express';
import { verifyFirebaseToken } from '../services/firebase';
import { db } from '../db/index';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    firebaseUid: string;
    phone: string;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split('Bearer ')[1];
    const decoded = await verifyFirebaseToken(token);

    // Find or create user in our database
    let [user] = await db.select().from(users).where(eq(users.firebaseUid, decoded.uid));

    if (!user) {
      [user] = await db.insert(users).values({
        firebaseUid: decoded.uid,
        phone: decoded.phone_number || '',
      }).returning();
    }

    req.user = {
      id: user.id,
      firebaseUid: user.firebaseUid,
      phone: user.phone,
    };

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};