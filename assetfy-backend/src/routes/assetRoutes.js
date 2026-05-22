import express from 'express';
import multer from 'multer';
import { registerAsset, uploadCoverImage, getAssetInfo, getAssetInvestments } from '../controllers/assetController.js';

const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();
router.post('/register', registerAsset);
router.post('/cover-image', upload.single('coverImage'), uploadCoverImage);
router.get('/info', getAssetInfo);
router.get('/investments', getAssetInvestments);
export default router;