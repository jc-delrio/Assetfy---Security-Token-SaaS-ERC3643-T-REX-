import { getCompanyDistributionContract, getInvestorDistributionContract } from '../services/contract-distribution.service.js';
import { supabase } from '../config/supabase.config.js';
import { ethers, parseEther } from 'ethers';
import { ensureAllowance, paymentTokenAbi } from '../services/contract-sto.service.js';

import { decodeContractDistributionError } from '../utils/customDistributionErrors.js';


// Añade una distribución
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

        // Gestionamos los permisos del payment token para que la empresa deposite EURD
        console.log(`  [Allowance] 🧐 Asegurando permiso (allowance) del token de pago...`);
        const totalAmount = distributions.reduce((acc, val) => acc + Number(val), 0);
        const paymentTokenAddress = await distributionContract.paymentToken();
        const paymentTokenContract = new ethers.Contract(paymentTokenAddress, paymentTokenAbi, distributionContract.runner);
        const distributionContractAddress = await distributionContract.getAddress();

        await ensureAllowance(paymentTokenContract, companyWalletAddress, distributionContractAddress, parseEther(totalAmount.toString()));

        console.log(`  [1/2] 🚀  Enviando tx addDistribution al contrato Distribution...`);
        const tx = await distributionContract.addDistribution(tokenAddress, investors, distributions.map((dist) => parseEther(dist)));
        console.log(`         ✅  Tx enviada — Hash: ${tx.hash}`);
        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada en bloque: ${receipt.blockNumber}`);

        // Obtener asset_id
        const { data: asset, error: assetError } = await supabase
            .from('assets').select('id').ilike('address', tokenAddress).single();
        if (assetError) throw assetError;

        console.log(`  [2/2] 💾  Guardando distribución en base de datos...`);
        const { data: newDistribution, error: distributionError } = await supabase
            .from('distributions')
            .insert([
                {
                    company_id: companyId,
                    asset_id: asset.id,
                    total_amount: totalAmount,
                }
            ])
            .select()
            .single();

        if (distributionError) throw distributionError;

        // Crear reclamos individuales en distribution_claims
        const claims = investors.map((addr, idx) => ({
            distribution_id: newDistribution.id,
            investor_address: addr,
            amount: Number(distributions[idx]),
            status: 'pending'
        }));

        const { error: claimsError } = await supabase
            .from('distribution_claims')
            .insert(claims);

        if (claimsError) throw claimsError;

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

        const { investorWalletAddress, distributionContract } = await getInvestorDistributionContract(userId, tokenAddress);

        console.log(`  [1/3] 🔍   Smart Account del Inversor: ${investorWalletAddress}`);

        console.log(`  [2/3] 🚀  [Relayer] Enviando transacción patrocinada...`);
        const tx = await distributionContract.withdrawDistribution(tokenAddress);

        console.log(`  [3/3] ✅  Hash de transacción enviado: ${tx.hash}`);
        const receipt = await tx.wait();
        console.log(`  ✅ Transacción confirmada en bloque: ${receipt.blockNumber}`);

        // 1. Obtener el inversor (para obtener su wallet address)
        const { data: investor, error: investorError } = await supabase
            .from('investors')
            .select('address')
            .eq('id', userId)
            .single();
        if (investorError || !investor) throw new Error(`Inversor con ID ${userId} no encontrado.`);

        // 2. Obtener el asset_id a partir del tokenAddress
        const { data: asset, error: assetError } = await supabase
            .from('assets')
            .select('id')
            .ilike('address', tokenAddress)
            .single();
        if (assetError) throw assetError;

        // 3. Obtener todas las cabeceras de distribución para este asset_id
        const { data: distributionIds, error: distIdsError } = await supabase
            .from('distributions')
            .select('id')
            .eq('asset_id', asset.id);
        if (distIdsError) throw distIdsError;

        const ids = (distributionIds || []).map(d => d.id);

        if (ids.length > 0) {
            // 4. Actualizar todos los reclamos pendientes de este inversor para este asset a 'withdrawn'
            const { error: updateError } = await supabase
                .from('distribution_claims')
                .update({ status: 'withdrawn', withdrawn_at: new Date() })
                .in('distribution_id', ids)
                .eq('investor_address', investor.address)
                .eq('status', 'pending');

            if (updateError) throw updateError;
        }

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
        if (!tokenAddresses || tokenAddresses.length === 0) {
            return res.status(400).json({ error: "Debe proporcionar al menos un tokenAddress" });
        }
        console.log(`  [1/3] 🔍   Smart Account del Inversor: ${(await getInvestorDistributionContract(userId, tokenAddresses[0])).investorWalletAddress}`);
        const { distributionContract } = await getInvestorDistributionContract(userId, tokenAddresses[0]);
        console.log(`  [2/3] 🚀  [Relayer] Enviando transacción withdrawMultiple patrocinada...`);
        const tx = await distributionContract.withdrawMultiple(tokenAddresses);
        console.log(`  [3/3] ✅  Hash de transacción enviado: ${tx.hash}`);
        const receipt = await tx.wait();
        console.log(`  ✅ Transacción confirmada en bloque: ${receipt.blockNumber}`);

        // 1. Obtener el inversor (para obtener su wallet address)
        const { data: investor, error: investorError } = await supabase
            .from('investors')
            .select('address')
            .eq('id', userId)
            .single();
        if (investorError || !investor) throw new Error(`Inversor con ID ${userId} no encontrado.`);

        // 2. Obtener los ids de los assets a partir de los tokenAddresses
        const { data: assets, error: assetsError } = await supabase
            .from('assets')
            .select('id')
            .in('address', tokenAddresses);
        if (assetsError) throw assetsError;

        const assetIds = (assets || []).map(a => a.id);

        if (assetIds.length > 0) {
            // 3. Obtener las cabeceras de distribución para estos assets
            const { data: distributionIds, error: distIdsError } = await supabase
                .from('distributions')
                .select('id')
                .in('asset_id', assetIds);
            if (distIdsError) throw distIdsError;

            const ids = (distributionIds || []).map(d => d.id);

            if (ids.length > 0) {
                // 4. Actualizar todos los reclamos pendientes de este inversor para estos assets a 'withdrawn'
                const { error: updateError } = await supabase
                    .from('distribution_claims')
                    .update({ status: 'withdrawn', withdrawn_at: new Date() })
                    .in('distribution_id', ids)
                    .eq('investor_address', investor.address)
                    .eq('status', 'pending');

                if (updateError) throw updateError;
            }
        }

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