import { ethers } from "ethers";
import { getCompanyStoContract } from '../services/blockchain.js';

export const startFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress, price, supply, minInvestment, maxInvestment, allowRejects } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.startFinancing(tokenAddress, ethers.parseUnits(price.toString(), 18), ethers.parseUnits(supply.toString(), 18), ethers.parseUnits(minInvestment.toString(), 18), ethers.parseUnits(maxInvestment.toString(), 18), allowRejects);
        const receipt = await tx.wait();

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Iniciada" });
    } catch (error) {
        res.status(500).json({ error: String(error.shortMessage || error.message) });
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

export const endFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.endFinancing(tokenAddress);
        const receipt = await tx.wait();

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Finalizada" });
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
        const { companyId, tokenAddress } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.rejectInvestment(tokenAddress);
        const receipt = await tx.wait();

        res.json({ success: true, txHash: receipt.hash, action: "Inversión rechazada" });
    } catch (error) {
        res.status(500).json({ error: error.shortMessage || error.message });
    }
};

