import { Router } from 'express';
import { upload } from '../middleware/upload';
import { createComplaint, getComplaints } from '../controllers/complaints';

const router = Router();

// Temporarily removed authenticate middleware for testing
router.post('/', upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'audio', maxCount: 10 }, // allow up to 10 segments
]), createComplaint);

router.get('/', getComplaints);

export default router;