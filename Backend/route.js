import express from 'express';
import multer from 'multer';
import { diagnosePlant, getScanHistory } from './controller.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/diagnose', upload.single('image'), diagnosePlant);
router.get('/history', getScanHistory);

export default router;