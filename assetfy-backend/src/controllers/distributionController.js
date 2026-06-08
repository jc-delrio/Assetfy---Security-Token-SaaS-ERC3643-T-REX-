import { getCompanyDistributionContract, getInvestorDistributionContract } from '../services/contract-distribution.service.js';
import { supabase } from '../config/supabase.config.js';
import { ethers } from 'ethers';
import { ensureAllowance, paymentTokenAbi } from '../services/contract-sto.service.js';

import { decodeContractDistributionError } from '../utils/customDistributionErrors.js';

/**
 * Añade una distribución.
 */
export const addDistribution = async (req, res) => {
    try {
        const { companyId, tokenAddress, investors, distributions } = req.body;
        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  AÑADIR DISTRIBUCIÓN`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  💰 Token   : ${tokenAddress}`);
        console.log(`  💰 Inversores: ${investors}`);
        console.log(`  💰 Cantidad: ${distributions}`);
        console.log(`${'─'.repeat(60)}`);

        const { companyWalletAddress, distributionContract } = await getCompanyDistributionContract(companyId);

        console.log(`  [Allowance] 🧐 Asegurando permiso (allowance) del token de pago...`);
        const totalAmount = distributions.reduce((acc, val) => acc + BigInt(val), 0n);
        const paymentTokenAddress = await distributionContract.paymentToken();
        const paymentTokenContract = new ethers.Contract(paymentTokenAddress, paymentTokenAbi, distributionContract.runner);
        const distributionContractAddress = await distributionContract.getAddress();

        await ensureAllowance(paymentTokenContract, companyWalletAddress, distributionContractAddress, totalAmount);

        console.log(`  [1/2] 🚀  Enviando tx addDistribution al contrato Distribution...`);
        const tx = await distributionContract.addDistribution(tokenAddress, investors, distributions);
        console.log(`         ✅  Tx enviada — Hash: ${tx.hash}`);
        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada en bloque: ${receipt.blockNumber}`);

        // Obtener asset_id
        const { data: asset, error: assetError } = await supabase
            .from('assets').select('id').ilike('address', tokenAddress).single();
        if (assetError) throw assetError;

        console.log(`  [2/2] 💾  Guardando distribución en base de datos...`);
        const { error: distributionError } = await supabase
            .from('distributions')
            .insert([
                {
                    company_id: companyId,
                    asset_id: asset.id,
                    investors: investors,
                    distributions: distributions,
                }
            ])
            .select()
            .single();

        if (distributionError) throw distributionError;

        console.log(`         ✅  Estado actualizado`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  🎉  DISTRIBUCIÓN AÑADIDA — Token: ${tokenAddress}`);
        console.log(`${'═'.repeat(60)}\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Distribución añadida" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractDistributionError(error) });
    }
};

/**
 * Realiza el cobro de una distribución de forma gasless (patrocinada por Paymaster)
 */
export const withdrawDistribution = async (req, res) => {
    try {
        const { userId, tokenAddress } = req.body;
        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  RETIRAR REPARTO (GASLESS RELAYER)`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  👤 Inversor: ${userId}`);
        console.log(`  🪙 Token   : ${tokenAddress}`);
        console.log(`${'─'.repeat(60)}`);

        const { investorWalletAddress, distributionContract } = await getInvestorDistributionContract(userId);

        console.log(`  [1/3] 🔍   Smart Account del Inversor: ${investorWalletAddress}`);

        console.log(`  [2/3] 🚀  [Relayer] Enviando transacción patrocinada...`);
        const tx = await distributionContract.withdrawDistribution(tokenAddress);

        console.log(`  [3/3] ✅  Hash de transacción enviado: ${tx.hash}`);
        const receipt = await tx.wait();
        console.log(`  ✅ Transacción confirmada en bloque: ${receipt.blockNumber}`);
        console.log(`${'═'.repeat(60)}\n`);
        res.json({ success: true, txHash: receipt.hash, action: "Distribution Withdrawn" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractDistributionError(error) });
    }
};

/**
 * Realiza el cobro múltiple de distribuciones de forma gasless
 */
export const withdrawMultipleDistributions = async (req, res) => {
    try {
        const { userId, tokenAddresses } = req.body;
        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  RETIRAR MÚLTIPLE REPARTO (GASLESS)`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  👤 Inversor: ${userId}`);
        console.log(`  🪙 Tokens   : ${tokenAddresses}`);
        console.log(`${'─'.repeat(60)}`);
        const { distributionContract } = await getInvestorDistributionContract(userId);
        console.log(`  [Relayer] Enviando transacción withdrawMultiple patrocinada...`);
        const tx = await distributionContract.withdrawMultiple(tokenAddresses);
        const receipt = await tx.wait();
        res.json({ success: true, txHash: receipt.hash, action: "Multiple Distributions Withdrawn" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractDistributionError(error) });
    }
};

export const reclaimExpiredFunds = async (req, res) => {
    try {
        const { companyId, tokenAddress, investors } = req.body;
        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  RECUPERAR FONDOS VENCIDOS`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  💰 Token   : ${tokenAddress}`);
        console.log(`  💰 Inversores: ${investors}`);
        console.log(`${'─'.repeat(60)}`);

        const { distributionContract } = await getCompanyDistributionContract(companyId);
        const tx = await distributionContract.reclaimExpiredFunds(tokenAddress, investors);
        const receipt = await tx.wait();
        res.json({ success: true, txHash: receipt.hash, action: "Expired Funds Reclaimed" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractDistributionError(error) });
    }
};

export const pauseDistribution = async (req, res) => {
    try {
        const { companyId } = req.body;
        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  PAUSAR DISTRIBUCIÓN`);
        console.log(`${'═'.repeat(60)}`);

        const { distributionContract } = await getCompanyDistributionContract(companyId);
        const tx = await distributionContract.pauseDistribution();
        const receipt = await tx.wait();
        res.json({ success: true, txHash: receipt.hash, action: "Distribution Paused" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractDistributionError(error) });
    }
};

export const unpauseDistribution = async (req, res) => {
    try {
        const { companyId } = req.body;
        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  DESPAUSAR DISTRIBUCIÓN`);
        console.log(`${'═'.repeat(60)}`);

        const { distributionContract } = await getCompanyDistributionContract(companyId);
        const tx = await distributionContract.unpauseDistribution();
        const receipt = await tx.wait();
        res.json({ success: true, txHash: receipt.hash, action: "Distribution Unpaused" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractDistributionError(error) });
    }
};