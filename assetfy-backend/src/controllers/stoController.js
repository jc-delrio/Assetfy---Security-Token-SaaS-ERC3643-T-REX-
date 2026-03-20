import { getCompanyStoContract } from '../services/blockchain.js';

export const startFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress, price, supply, allowRejects } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.startFinancing(tokenAddress, price, supply, allowRejects);
        const receipt = await tx.wait();

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Iniciada" });
    } catch (error) {
        res.status(500).json({ error: error.shortMessage || error.message });
    }
};

export const pauseFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.pauseFinancing(tokenAddress);
        const receipt = await tx.wait();

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Pausada" });
    } catch (error) {
        res.status(500).json({ error: error.shortMessage || error.message });
    }
};

export const unpauseFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.unpauseFinancing(tokenAddress);
        const receipt = await tx.wait();

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Reanudada" });
    } catch (error) {
        res.status(500).json({ error: error.shortMessage || error.message });
    }
};

export const completeFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.completeFinancing(tokenAddress);
        const receipt = await tx.wait();

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Completada" });
    } catch (error) {
        res.status(500).json({ error: error.shortMessage || error.message });
    }
};

export const cancelFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.cancelFinancing(tokenAddress);
        const receipt = await tx.wait();

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Cancelada" });
    } catch (error) {
        res.status(500).json({ error: error.shortMessage || error.message });
    }
};

export const invest = async (req, res) => {
    try {
        const { companyId, tokenAddress, amount } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.invest(tokenAddress, amount);
        const receipt = await tx.wait();

        res.json({ success: true, txHash: receipt.hash, action: "Inversión realizada" });
    } catch (error) {
        res.status(500).json({ error: error.shortMessage || error.message });
    }
};

export const rejectInvestment = async (req, res) => {
    try {
        const { companyId, tokenAddress, investor } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.rejectInvestment(tokenAddress, investor);
        const receipt = await tx.wait();

        res.json({ success: true, txHash: receipt.hash, action: "Inversión rechazada" });
    } catch (error) {
        res.status(500).json({ error: error.shortMessage || error.message });
    }
};

