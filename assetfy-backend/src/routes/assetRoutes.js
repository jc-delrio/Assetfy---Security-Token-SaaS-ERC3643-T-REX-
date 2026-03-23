import express from 'express';
import { registerAsset, getAssetInfo } from '../controllers/assetController.js';

const router = express.Router();
router.post('/register', registerAsset);
router.get('/info', getAssetInfo);
export default router;