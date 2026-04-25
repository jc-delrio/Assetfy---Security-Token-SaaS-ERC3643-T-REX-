import express from 'express';
import { registerCompany } from '../controllers/companyController.js';
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

router.post('/register', upload.single('logo'), registerCompany);

export default router;