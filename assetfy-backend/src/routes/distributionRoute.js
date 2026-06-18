import express from 'express';
import {
    addDistribution,
    withdrawDistribution,
    withdrawMultipleDistributions,
    pauseDistribution,
    unpauseDistribution,
    reclaimExpiredFunds
} from '../controllers/distributionController.js';

const router = express.Router();

router.post('/add', addDistribution);
router.post('/withdraw', withdrawDistribution);
router.post('/withdrawMultiple', withdrawMultipleDistributions);
router.post('/pause', pauseDistribution);
router.post('/unpause', unpauseDistribution);
router.post('/reclaimExpiredFunds', reclaimExpiredFunds);

export default router;