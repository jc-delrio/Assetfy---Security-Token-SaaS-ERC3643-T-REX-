import express from 'express';
import { registerInvestor, updateInvestorAccount, getInvestorStats, getInvestorInvestments } from '../controllers/investorController.js';

const router = express.Router();

router.post('/register', registerInvestor);
router.put('/account', updateInvestorAccount);
router.get('/stats', getInvestorStats);
router.get('/investments', getInvestorInvestments);

export default router;