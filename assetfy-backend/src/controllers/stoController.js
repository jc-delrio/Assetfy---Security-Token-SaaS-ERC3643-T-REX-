import { ethers } from "ethers";
import { getCompanyStoContract, getInvestorContracts, ensureAllowance, verifyInvestorIdentity, tokenAbi, identityRegistryAbi } from '../services/contract-sto.service.js';
import { supabase } from '../config/supabase.config.js';
import { decodeContractSTOError } from '../utils/customSTOErrors.js';

// Iniciar financiación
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

        // Llamada a la función startFinancing del contrato STO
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
            .from('assets').select('id').ilike('address', tokenAddress).single();
        if (assetError) throw assetError;

        console.log(`  [2/3] 💾  Guardando financiación en base de datos...`);
        const { error: financingError } = await supabase
            .from('financings')
            .insert([{
                asset_id: asset.id,
                amount: amount,
                total_supply: supply,
                available_supply: supply,
                price: price,
                funds: 0,
                min_invest: minInvestment,
                max_invest: maxInvestment,
                status: "financing"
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
        res.status(500).json({ success: false, error: decodeContractSTOError(error) });
    }
};

// Pausar financiación
export const pauseFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        console.log(`\n${'─'.repeat(60)}`);
        console.log(`  ⏸️   PAUSE FINANCING — Token: ${tokenAddress}`);
        console.log(`${'─'.repeat(60)}`);

        // Llamada a la función pauseFinancing del contrato STO
        const { stoContract } = await getCompanyStoContract(companyId);
        console.log(`  [1/2] 🚀  Enviando tx pauseFinancing...`);
        const tx = await stoContract.pauseFinancing(tokenAddress);
        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada — Hash: ${receipt.hash}`);

        console.log(`  [2/2] 🔄  Actualizando estado → "paused"...`);
        const { error: projectError } = await supabase
            .from('assets').update({ status: "paused" }).ilike('address', tokenAddress);
        if (projectError) throw projectError;
        console.log(`         ✅  Estado actualizado\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Pausada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractSTOError(error) });
    }
};

// Reanudar financiación
export const unpauseFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        console.log(`\n${'─'.repeat(60)}`);
        console.log(`  ▶️   UNPAUSE FINANCING — Token: ${tokenAddress}`);
        console.log(`${'─'.repeat(60)}`);

        // Llamada a la función unpauseFinancing del contrato STO
        const { stoContract } = await getCompanyStoContract(companyId);
        console.log(`  [1/2] 🚀  Enviando tx unpauseFinancing...`);
        const tx = await stoContract.unpauseFinancing(tokenAddress);
        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada — Hash: ${receipt.hash}`);

        console.log(`  [2/2] 🔄  Actualizando estado → "financing"...`);
        const { error: projectError } = await supabase
            .from('assets').update({ status: "financing" }).ilike('address', tokenAddress);
        if (projectError) throw projectError;
        console.log(`         ✅  Estado actualizado\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Reanudada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractSTOError(error) });
    }
};

// Completar la financiación
export const completeFinancing = async (req, res) => {
    try {
        const { companyId, tokenAddress } = req.body;
        console.log(`\n${'─'.repeat(60)}`);
        console.log(`  ✔️   COMPLETE FINANCING — Token: ${tokenAddress}`);
        console.log(`${'─'.repeat(60)}`);

        const { stoContract, companyWalletAddress } = await getCompanyStoContract(companyId);

        // Obtener la financiación para saber el ID
        const { data: assetData, error: assetError } = await supabase
            .from('assets')
            .select('id')
            .ilike('address', tokenAddress)
            .single();
        if (assetError) throw assetError;

        const { data: financings, error: fetchFinancingError } = await supabase
            .from('financings')
            .select('id')
            .eq('asset_id', assetData.id)
            .order('created_at', { ascending: false })
            .limit(1);

        if (fetchFinancingError) throw fetchFinancingError;
        if (!financings || financings.length === 0) throw new Error("No financing found for this asset");
        const financing = financings[0];

        // Verificar identidad de la empresa (recibirá los token sobrantes)
        console.log(`  [1/3] 🛡️  Verificando identidad de la empresa...`);
        console.log(`         ℹ️  Verificando empresa: ${companyWalletAddress}`);
        const { data: companyDB } = await supabase.from('companies').select('identity_address').eq('id', companyId).single();

        const tokenContract = new ethers.Contract(tokenAddress, tokenAbi, stoContract.runner);
        const irAddress = await tokenContract.identityRegistry();
        const irContract = new ethers.Contract(irAddress, identityRegistryAbi, stoContract.runner);

        // Verificar si la empresa está registrada en el T-REX
        const companyRegistered = await irContract.isVerified(companyWalletAddress);
        if (!companyRegistered) { // Si no está, registrar la empresa
            console.log(`         📝 Registrando empresa en el T-REX...`);
            await (await irContract.registerIdentity(companyWalletAddress, companyDB.identity_address, 724)).wait(); // Por defecto compliance, id: 724 ES
        }

        console.log(`  [2/3] 🚀  Enviando tx completeFinancing...`);
        const tx = await stoContract.completeFinancing(tokenAddress);
        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada — Hash: ${receipt.hash}`);

        console.log(`  [3/3] 💾  Actualizando base de datos...`);
        const { error: financingError } = await supabase
            .from('financings')
            .update({ available_supply: 0, status: 'completed' })
            .eq('id', financing.id);
        if (financingError) throw financingError;
        console.log(`         ✅  Supply actualizado\n`);

        const { error: projectError } = await supabase
            .from('assets').update({ status: "completed" }).ilike('address', tokenAddress);
        if (projectError) throw projectError;
        console.log(`         ✅  Estado actualizado\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Completada" });
    } catch (error) {
        console.error("Error en completeFinancing:", error);
        res.status(500).json({ success: false, error: decodeContractSTOError(error) });
    }
};

// Cancelar la financiación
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
            .from('assets').update({ status: "cancelled" }).ilike('address', tokenAddress);
        if (projectError) throw projectError;
        console.log(`         ✅  Estado actualizado\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Cancelada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractSTOError(error) });
    }
};

// Finalizar la financiación - no permite mas rondas de inversión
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
            .from('assets').update({ status: "ended" }).ilike('address', tokenAddress);
        if (projectError) throw projectError;
        console.log(`         ✅  Estado actualizado\n`);

        res.json({ success: true, txHash: receipt.hash, action: "Financiación Finalizada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractSTOError(error) });
    }
};

// Invertir en el STO
export const invest = async (req, res) => {
    try {
        const { companyId, userId, tokenAddress, amount, price } = req.body;
        console.log(`\n${'─'.repeat(60)}`);
        console.log(`  📈  INVEST — Token: ${tokenAddress}  |  Amount: ${amount}`);
        console.log(`${'─'.repeat(60)}`);

        // Obtener los contratos necesarios
        const { investorWalletAddress, stoContract, paymentTokenContract } = await getInvestorContracts(companyId, userId);

        console.log(`  [INFO] 👤 Wallet ejecutora (SCA ZeroDev): ${investorWalletAddress}`);

        // Verificar la identidad del inversor en el T-REX
        console.log(`  [1/4] 🛡️  Verificando identidad T-REX del inversor...`);
        await verifyInvestorIdentity(tokenAddress, investorWalletAddress, companyId);

        const priceInWei = ethers.parseUnits(price.toString(), 18);
        const totalToApprove = priceInWei * BigInt(amount);

        // Es necesario gestionar los permisos en payment token
        console.log(`  [2/4] 💰  Gestionando permiso (allowance) de tokens...`);
        await ensureAllowance(paymentTokenContract, investorWalletAddress, stoContract.target, totalToApprove);

        console.log(`  [3/4] 🚀  Enviando tx invest...`);
        const tx = await stoContract.invest(tokenAddress, amount);

        const receipt = await tx.wait();
        console.log(`         ✅  Confirmada — Hash: ${receipt.hash}`);

        // Obtener asset_id
        const { data: asset, error: assetError } = await supabase
            .from('assets').select('id').ilike('address', tokenAddress).single();
        if (assetError) throw assetError;

        // Obtener financiación
        const { data: financings, error: fetchFinancingError } = await supabase
            .from('financings')
            .select('id, available_supply, funds')
            .eq('asset_id', asset.id)
            .order('created_at', { ascending: false })
            .limit(1);
        if (fetchFinancingError) throw fetchFinancingError;
        if (!financings || financings.length === 0) throw new Error("No financing found for this asset");
        const financing = financings[0];

        console.log(`  [4/4] 💾  Actualizando base de datos...`);
        const { error: financingError } = await supabase
            .from('financings')
            .update({ available_supply: financing.available_supply - amount, funds: financing.funds + amount * price })
            .eq('id', financing.id);
        if (financingError) throw financingError;
        console.log(`         ✅  Supply actualizado\n`);

        // Guardar inversion en tabla "investments":
        const { error: investmentError } = await supabase
            .from('investments')
            .insert([
                {
                    investor_id: userId,
                    financing_id: financing.id,
                    amount: amount,
                    price: price
                }
            ]);
        if (investmentError) throw investmentError;
        console.log(`         ✅  Inversion guardada\n`);

        // Actualizar a financiacion completada si disponible es 0
        if (financing.available_supply - amount === 0) {
            console.log(`  [EXTRA] 💰  Actualizando proyecto a completado...`);
            const { error: projectError } = await supabase
                .from('assets')
                .update({ status: "completed" })
                .eq('id', asset.id);
            if (projectError) throw projectError;
            console.log(`         ✅  Proyecto completado\n`);
        }

        res.json({ success: true, txHash: receipt.hash, action: "Inversión realizada" });
    } catch (error) {
        res.status(500).json({ success: false, error: decodeContractSTOError(error) });
    }
};

// Rechazar la inversión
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
        res.status(500).json({ success: false, error: decodeContractSTOError(error) });
    }
};

