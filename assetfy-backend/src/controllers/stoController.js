import { ethers } from "ethers";
import { getCompanyStoContract } from '../services/blockchain.js';
import { supabase } from '../config/supabase.js';
import { decodeContractError } from '../utils/customSTOErrors.js';

export const startFinancing = async (req, res) => {
    try {
        console.log("Iniciando financiación");
        console.log(req.body);

        const { companyId, tokenAddress, amount, price, supply, minInvestment, maxInvestment, allowRejects } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.startFinancing(tokenAddress.toLowerCase(), ethers.parseUnits(price.toString(), 18), ethers.parseUnits(supply.toString(), 18), ethers.parseUnits(minInvestment.toString(), 18), ethers.parseUnits(maxInvestment.toString(), 18), allowRejects);
        const receipt = await tx.wait();

        // Obtener asset_id
        const { data: asset, error: assetError } = await supabase
            .from('assets')
            .select('id')
            .eq('address', tokenAddress)
            .single();

        if (assetError) throw assetError;

        // Guardar Financiación en Supabase
        const { error: financingError } = await supabase
            .from('financing')
            .insert([
                {
                    asset_id: asset.id,
                    amount: amount,
                    total_supply: supply,
                    available_supply: supply,
                    price: price,
                    min_invest: minInvestment,
                    max_invest: maxInvestment
                },
            ])
            .select();

        if (financingError) throw financingError;

        // Actualizar estado del proyecto
        const { error: projectError } = await supabase
            .from('assets')
            .update({ status: "financing" })
            .eq('id', asset.id);

        if (projectError) throw projectError;

        if (financingError) throw financingError;

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Iniciada" });
    } catch (error) {
        console.error("Error en startFinancing:", error);
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const pauseFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.pauseFinancing(tokenAddress);
        const receipt = await tx.wait();

        // Actualizar estado del proyecto
        const { error: projectError } = await supabase
            .from('assets')
            .update({ status: "paused" })
            .eq('address', tokenAddress);

        if (projectError) throw projectError;

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Pausada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const unpauseFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.unpauseFinancing(tokenAddress);
        const receipt = await tx.wait();

        // Actualizar estado del proyecto
        const { error: projectError } = await supabase
            .from('assets')
            .update({ status: "financing" })
            .eq('address', tokenAddress);

        if (projectError) throw projectError;

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Reanudada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const completeFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.completeFinancing(tokenAddress);
        const receipt = await tx.wait();

        // Actualizar estado del proyecto
        const { error: projectError } = await supabase
            .from('assets')
            .update({ status: "completed" })
            .eq('address', tokenAddress);

        if (projectError) throw projectError;

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Completada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const cancelFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.cancelFinancing(tokenAddress);
        const receipt = await tx.wait();

        // Actualizar estado del proyecto
        const { error: projectError } = await supabase
            .from('assets')
            .update({ status: "cancelled" })
            .eq('address', tokenAddress);

        if (projectError) throw projectError;

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Cancelada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const endFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.endFinancing(tokenAddress);
        const receipt = await tx.wait();

        // Actualizar estado del proyecto
        const { error: projectError } = await supabase
            .from('assets')
            .update({ status: "ended" })
            .eq('address', tokenAddress);

        if (projectError) throw projectError;

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Finalizada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const invest = async (req, res) => {
    try {
        const { companyId, tokenAddress, amount } = req.body;
        const { stoContract } = await getCompanyStoContract(companyId);

        const tx = await stoContract.invest(tokenAddress, amount);
        const receipt = await tx.wait();

        // Obtener asset_id
        const { data: asset, error: assetError } = await supabase
            .from('assets')
            .select('id')
            .eq('address', tokenAddress)
            .single();

        if (assetError) throw assetError;

        // Actualizar financiacion 
        const { error: financingError } = await supabase
            .from('financing')
            .update({ available_supply: available_supply - amount })
            .eq('asset_id', asset.id);

        if (financingError) throw financingError;

        res.json({ success: true, txHash: receipt.hash, action: "Inversión realizada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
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
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

