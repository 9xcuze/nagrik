import { Request, Response } from 'express';
import { db } from '../db/index';
import { complaints } from '../db/schema';
import { uploadImage, uploadAudio } from '../services/cloudinary';
import { processComplaint } from '../services/ai';
import { eq } from 'drizzle-orm';

export const createComplaint = async (req: Request, res: Response) => {
  try {
    console.log('Received body:', req.body);
    console.log('Received files:', req.files);
    const { userId, description, latitude, longitude, address } = req.body;
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    if (!latitude || !longitude || !userId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!description && !files?.image?.[0] && !files?.audio) {
      return res.status(400).json({ error: 'Please provide a description, image, or audio' });
    }

    let imageUrl: string | undefined;
    let audioUrls: string[] = [];
    let imagePath: string | undefined;
    let audioPaths: string[] = [];

    if (files?.image?.[0]) {
      imagePath = files.image[0].path;
      imageUrl = await uploadImage(imagePath);
    }

    if (files?.audio && Array.isArray(files.audio)) {
      for (const audioFile of files.audio) {
        audioPaths.push(audioFile.path);
        const url = await uploadAudio(audioFile.path);
        audioUrls.push(url);
      }
    }

    // Save complaint immediately with pending status
    const [complaint] = await db.insert(complaints).values({
      userId,
      title: 'Processing...',
      description: description || '',
      imageUrl,
      audioUrl: audioUrls[0] || undefined,
      audioUrls: audioUrls.length > 0 ? JSON.stringify(audioUrls) : undefined,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      address,
      status: 'pending',
    }).returning();

    // Respond immediately so the user doesn't wait
    res.status(201).json({ success: true, complaint });

    // Run AI pipeline in background
    processComplaint({
      imagePath,
      audioPaths,
      userDescription: description,
      address,
    }).then(async (aiResult) => {
      // Update complaint with AI results
      await db.update(complaints)
  .set({
    title: aiResult.title,
    formalComplaint: aiResult.formalComplaint,
    department: aiResult.department,
    status: 'assigned',
  })
  .where(eq(complaints.id, complaint.id));
      console.log(`✅ Complaint ${complaint.id} updated with AI results`);
    }).catch(err => {
      console.error('AI pipeline failed:', err);
    });

  } catch (error) {
    console.error('Error creating complaint:', JSON.stringify(error, null, 2));
    res.status(500).json({ error: 'Failed to create complaint', details: String(error) });
  }
};

export const getComplaints = async (req: Request, res: Response) => {
  try {
    const allComplaints = await db.select().from(complaints);
    res.json({ success: true, complaints: allComplaints });
  } catch (error) {
    console.error('Full error:', error);
    res.status(500).json({ error: 'Failed to fetch complaints', details: String(error) });
  }
};