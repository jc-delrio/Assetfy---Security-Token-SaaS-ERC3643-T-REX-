import express from 'express';
import { registerCompany, getCompanySTOAddress } from '../controllers/companyController.js';

const router = express.Router();
router.post('/register', registerCompany);
router.get('/sto-address', getCompanySTOAddress);

export default router;