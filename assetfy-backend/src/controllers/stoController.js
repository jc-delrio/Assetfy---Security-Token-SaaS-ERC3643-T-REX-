import { ethers } from "ethers";
import { getCompanyStoContract, getInvestorContracts } from '../services/blockchain.js';
import { supabase } from '../config/supabase.config.js';
import { decodeContractError } from '../utils/customSTOErrors.js';

export const startFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress, amount, price, supply, minInvestment, maxInvestment, allowRejects } = req.body;

        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  💰  START FINANCING`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  🏦  Empresa   : ${companyId}`);
        console.log(`  🪙  Token     : ${tokenAddress}`);
        console.log(`  💵  Precio    : ${price}  |  Supply: ${supply}`);
        console.log(`  📊  Min/Max   : ${minInvestment} / ${maxInvestment}`);
        console.log(`${'─'.repeat(60)}`);

        const { stoContract } = await getCompanyStoContract(companyId);

        console.log(`  [1/3] 🚀  Enviando tx startFinancing al contrato STO...`);
        const tx = await stoContract.startFinancing(
            tokenAddress.toLowerCase(),
            ethers.parseUnits(price.toString(), 18),
            supply,
            minInvestment,
            maxInvestment,
            allowRejects
        );
        console.log(`         ✅  Tx enviada — Hash: ${tx.hash}`);
        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada en bloque: ${receipt.blockNumber}`);
        console.log(`${'─'.repeat(60)}`);

        // Obtener asset_id
        const { data: asset, error: assetError } = await supabase
            .from('assets').select('id').eq('address', tokenAddress).single();
        if (assetError) throw assetError;

        console.log(`  [2/3] 💾  Guardando financiación en base de datos...`);
        const { error: financingError } = await supabase
            .from('financing')
            .insert([{
                asset_id: asset.id,
                amount: amount,
                total_supply: supply,
                available_supply: supply,
                price: price,
                min_invest: minInvestment,
                max_invest: maxInvestment
            }])
            .select();
        if (financingError) throw financingError;
        console.log(`         ✅  Financiación registrada para asset ID: ${asset.id}`);
        console.log(`${'─'.repeat(60)}`);

        console.log(`  [3/3] 🔄  Actualizando estado del activo → "financing"...`);
        const { error: projectError } = await supabase
            .from('assets').update({ status: "financing" }).eq('id', asset.id);
        if (projectError) throw projectError;
        console.log(`         ✅  Estado actualizado`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  🎉  FINANCIACIÓN INICIADA — Token: ${tokenAddress}`);
        console.log(`${'═'.repeat(60)}\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Iniciada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const pauseFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        console.log(`\n${'─'.repeat(60)}`);
        console.log(`  ⏸️   PAUSE FINANCING — Token: ${tokenAddress}`);
        console.log(`${'─'.repeat(60)}`);

        const { stoContract } = await getCompanyStoContract(companyId);
        console.log(`  [1/2] 🚀  Enviando tx pauseFinancing...`);
        const tx = await stoContract.pauseFinancing(tokenAddress);
        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada — Hash: ${receipt.hash}`);

        console.log(`  [2/2] 🔄  Actualizando estado → "paused"...`);
        const { error: projectError } = await supabase
            .from('assets').update({ status: "paused" }).eq('address', tokenAddress);
        if (projectError) throw projectError;
        console.log(`         ✅  Estado actualizado\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Pausada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const unpauseFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        console.log(`\n${'─'.repeat(60)}`);
        console.log(`  ▶️   UNPAUSE FINANCING — Token: ${tokenAddress}`);
        console.log(`${'─'.repeat(60)}`);

        const { stoContract } = await getCompanyStoContract(companyId);
        console.log(`  [1/2] 🚀  Enviando tx unpauseFinancing...`);
        const tx = await stoContract.unpauseFinancing(tokenAddress);
        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada — Hash: ${receipt.hash}`);

        console.log(`  [2/2] 🔄  Actualizando estado → "financing"...`);
        const { error: projectError } = await supabase
            .from('assets').update({ status: "financing" }).eq('address', tokenAddress);
        if (projectError) throw projectError;
        console.log(`         ✅  Estado actualizado\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Reanudada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const completeFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        console.log(`\n${'─'.repeat(60)}`);
        console.log(`  ✔️   COMPLETE FINANCING — Token: ${tokenAddress}`);
        console.log(`${'─'.repeat(60)}`);

        const { stoContract } = await getCompanyStoContract(companyId);
        console.log(`  [1/2] 🚀  Enviando tx completeFinancing...`);
        const tx = await stoContract.completeFinancing(tokenAddress);
        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada — Hash: ${receipt.hash}`);

        console.log(`  [2/2] 🔄  Actualizando estado → "completed"...`);
        const { error: projectError } = await supabase
            .from('assets').update({ status: "completed" }).eq('address', tokenAddress);
        if (projectError) throw projectError;
        console.log(`         ✅  Estado actualizado\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Completada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const cancelFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        console.log(`\n${'─'.repeat(60)}`);
        console.log(`  🚫  CANCEL FINANCING — Token: ${tokenAddress}`);
        console.log(`${'─'.repeat(60)}`);

        const { stoContract } = await getCompanyStoContract(companyId);
        console.log(`  [1/2] 🚀  Enviando tx cancelFinancing...`);
        const tx = await stoContract.cancelFinancing(tokenAddress);
        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada — Hash: ${receipt.hash}`);

        console.log(`  [2/2] 🔄  Actualizando estado → "cancelled"...`);
        const { error: projectError } = await supabase
            .from('assets').update({ status: "cancelled" }).eq('address', tokenAddress);
        if (projectError) throw projectError;
        console.log(`         ✅  Estado actualizado\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Cancelada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const endFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        console.log(`\n${'─'.repeat(60)}`);
        console.log(`  🏁  END FINANCING — Token: ${tokenAddress}`);
        console.log(`${'─'.repeat(60)}`);

        const { stoContract } = await getCompanyStoContract(companyId);
        console.log(`  [1/2] 🚀  Enviando tx endFinancing...`);
        const tx = await stoContract.endFinancing(tokenAddress);
        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada — Hash: ${receipt.hash}`);

        console.log(`  [2/2] 🔄  Actualizando estado → "ended"...`);
        const { error: projectError } = await supabase
            .from('assets').update({ status: "ended" }).eq('address', tokenAddress);
        if (projectError) throw projectError;
        console.log(`         ✅  Estado actualizado\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Finalizada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const invest = async (req, res) => {
    try {
        const { companyId, userId, tokenAddress, amount, price } = req.body;
        console.log(`\n${'─'.repeat(60)}`);
        console.log(`  📈  INVEST — Token: ${tokenAddress}  |  Amount: ${amount}`);
        console.log(`${'─'.repeat(60)}`);

        const { investorWalletAddress, stoContract, paymentTokenContract } = await getInvestorContracts(companyId, userId);

        console.log(`  [INFO] 👤 Wallet ejecutora (SCA ZeroDev): ${investorWalletAddress}`);

        const priceInWei = ethers.parseUnits(price.toString(), 18);
        const totalToApprove = priceInWei * BigInt(amount);
        console.log(`[1/3] 💰 Approve de tokens...`, totalToApprove.toString() + "wei a STO " + stoContract.target);
        const approveTx = await paymentTokenContract.approve(stoContract.target, totalToApprove);
        await approveTx.wait();

        console.log(`  [2/3] 🚀  Enviando tx invest...`);
        const tx = await stoContract.invest(tokenAddress, amount);

        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada — Hash: ${receipt.hash}`);

        // Obtener asset_id
        const { data: asset, error: assetError } = await supabase
            .from('assets').select('id').eq('address', tokenAddress).single();
        if (assetError) throw assetError;

        // Obtener financiación actual
        const { data: financing, error: fetchFinancingError } = await supabase
            .from('financing')
            .select('id, available_supply')
            .eq('asset_id', asset.id)
            .single();
        if (fetchFinancingError) throw fetchFinancingError;

        console.log(`  [3/3] 💾  Actualizando supply disponible en base de datos...`);
        const { error: financingError } = await supabase
            .from('financing')
            .update({ available_supply: financing.available_supply - amount })
            .eq('id', financing.id);
        if (financingError) throw financingError;
        console.log(`         ✅  Supply actualizado\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Inversión realizada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

export const rejectInvestment = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        console.log(`\n${'─'.repeat(60)}`);
        console.log(`  ❌  REJECT INVESTMENT — Token: ${tokenAddress}`);
        console.log(`${'─'.repeat(60)}`);

        const { stoContract } = await getCompanyStoContract(companyId);
        console.log(`  [1/1] 🚀  Enviando tx rejectInvestment...`);
        const tx = await stoContract.rejectInvestment(tokenAddress);
        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada — Hash: ${receipt.hash}\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Inversión rechazada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractError(error) });
    }
};

