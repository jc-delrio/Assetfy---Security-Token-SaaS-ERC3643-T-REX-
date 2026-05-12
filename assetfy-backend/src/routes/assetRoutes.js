import express from 'express';
import multer from 'multer';
import { registerAsset, uploadCoverImage, getAssetInfo } from '../controllers/assetController.js';

const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();
router.post('/register', registerAsset);
router.post('/cover-image', upload.single('coverImage'), uploadCoverImage);
router.get('/info', getAssetInfo);
export default router;