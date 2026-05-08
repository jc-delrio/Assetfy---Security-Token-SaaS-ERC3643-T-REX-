import express from 'express';
import { registerInvestor, updateInvestorAccount } from '../controllers/investorController.js';

const router = express.Router();

router.post('/register', registerInvestor);
router.put('/account', updateInvestorAccount);

export default router;