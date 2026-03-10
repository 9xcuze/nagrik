import { Request, Response } from 'express';
import { db } from '../db/index';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';
import { verifyFirebaseToken } from '../services/firebase';

export const registerOrLogin = async (req: Request, res: Response) => {
  try {
    const { firebaseToken, name, preferredLanguage } = req.body;

    if (!firebaseToken) {
      return res.status(400).json({ error: 'Firebase token required' });
    }

    // Verify token with Firebase
    const decoded = await verifyFirebaseToken(firebaseToken);

    if (!decoded.phone_number) {
      return res.status(400).json({ error: 'Phone number not found in token' });
    }

    // Check if user exists
    let [user] = await db.select().from(users)
      .where(eq(users.firebaseUid, decoded.uid));

    if (!user) {
      // New user — create them
      [user] = await db.insert(users).values({
        firebaseUid: decoded.uid,
        phone: decoded.phone_number,
        name: name || null,
        preferredLanguage: preferredLanguage || 'en',
      }).returning();

      return res.status(201).json({
        success: true,
        isNewUser: true,
        user,
      });
    }

    // Existing user — optionally update name
    if (name && !user.name) {
      [user] = await db.update(users)
        .set({ name })
        .where(eq(users.id, user.id))
        .returning();
    }

    return res.status(200).json({
      success: true,
      isNewUser: false,
      user,
    });

  } catch (error) {
    console.error('Auth error:', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const { firebaseToken } = req.body;
    const decoded = await verifyFirebaseToken(firebaseToken);

    const [user] = await db.select().from(users)
      .where(eq(users.firebaseUid, decoded.uid));

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ success: true, user });
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
};