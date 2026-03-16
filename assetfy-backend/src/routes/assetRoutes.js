import express from 'express';
import { registerAsset } from '../controllers/assetController.js';

const router = express.Router();
router.post('/register', registerAsset);
export default router;