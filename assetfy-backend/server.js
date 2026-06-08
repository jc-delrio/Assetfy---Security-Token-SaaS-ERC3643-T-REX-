import express from 'express';
import cors from 'cors';
import stoRoutes from './src/routes/stoRoutes.js';
import companyRoutes from './src/routes/companyRoutes.js';
import assetRoutes from './src/routes/assetRoutes.js';
import investorRoutes from './src/routes/investorRoutes.js';
import distributionRoutes from './src/routes/distributionRoute.js';

const app = express();
app.use(cors());
app.use(express.json());

// Montamos todas las rutas de la plataforma
app.use('/api/companies', companyRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/investor', investorRoutes);
app.use('/api/sto', stoRoutes);
app.use('/api/distribution', distributionRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Backend corriendo en el puerto ${PORT}`);
});