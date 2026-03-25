import express from 'express';
import {
    startFinancing,
    pauseFinancing,
    unpauseFinancing,
    completeFinancing,
    cancelFinancing,
    endFinancing,
    invest,
    rejectInvestment
} from '../controllers/stoController.js';

const router = express.Router();

router.post('/start', startFinancing);
router.post('/pause', pauseFinancing);
router.post('/unpause', unpauseFinancing);
router.post('/complete', completeFinancing);
router.post('/cancel', cancelFinancing);
router.post('/end', endFinancing);
router.post('/invest', invest);
router.post('/reject', rejectInvestment);

export default router;