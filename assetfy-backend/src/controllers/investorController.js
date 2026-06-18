import { encryptPrivateKey } from '../utils/crypto.js';
import { supabase } from '../config/supabase.config.js';
import { generateNewKey, getEthersSigner } from '../services/account.service.js';
import { deployAndSetupIdentity } from '../services/contract-sto.service.js';

export const updateInvestorAccount = async (req, res) => {
    try {
        const { investorId, first_name, last_name } = req.body;

        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  ✏️   ACTUALIZACIÓN DE CUENTA INVERSOR`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  🆔  ID      : ${investorId}`);
        console.log(`  👤  Nombre  : ${first_name} ${last_name}`);
        console.log(`${'─'.repeat(60)}`);

        const { data, error } = await supabase
            .from('investors')
            .update({ first_name, last_name })
            .eq('id', investorId)
            .select()
            .single();

        if (error) throw new Error(`Fallo en Supabase: ${error.message}`);

        console.log(`  ✅  Cuenta actualizada correctamente`);
        console.log(`${'═'.repeat(60)}\n`);

        res.json({ success: true, investor: data });
    } catch (error) {
        console.error("Error al actualizar la cuenta del inversor:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};

export const getInvestorStats = async (req, res) => {
    try {
        const { companyId } = req.query;

        if (!companyId) {
            return res.status(400).json({ error: "companyId es obligatorio" });
        }

        // 1. Obtener inversores de la empresa
        const { data: investors, error: investorsError } = await supabase
            .from('investors')
            .select('id')
            .eq('company_id', companyId);

        if (investorsError) throw new Error(investorsError.message);
        if (!investors || investors.length === 0) {
            return res.json({ success: true, stats: {} });
        }

        const investorIds = investors.map(i => i.id);

        // 2. Obtener todas las inversiones de esos inversores
        const { data: investments, error: investmentsError } = await supabase
            .from('investments')
            .select('investor_id, financing_id, amount, price')
            .in('investor_id', investorIds);

        if (investmentsError) throw new Error(investmentsError.message);

        // 3. Agrupar por inversor
        const stats = {};
        const financingIdSets = {};
        let totalTokensMinted = 0;
        for (const inv of (investments ?? [])) {
            if (!stats[inv.investor_id]) {
                stats[inv.investor_id] = { totalInvested: 0, investmentCount: 0 };
                financingIdSets[inv.investor_id] = new Set();
            }
            stats[inv.investor_id].totalInvested += inv.amount * inv.price;
            financingIdSets[inv.investor_id].add(inv.financing_id);
            totalTokensMinted += inv.amount;
        }
        for (const id of Object.keys(stats)) {
            stats[id].investmentCount = financingIdSets[id].size;
        }

        // 4. Obtener total de beneficios repartidos en todos los proyectos de la empresa
        const { data: companyAssets, error: assetsError } = await supabase
            .from('assets')
            .select('id')
            .eq('company_id', companyId);

        let totalDistributions = 0;
        if (!assetsError && companyAssets && companyAssets.length > 0) {
            const assetIds = companyAssets.map(a => a.id);
            const { data: distributions, error: distError } = await supabase
                .from('distributions')
                .select('total_amount')
                .in('asset_id', assetIds);

            if (!distError && distributions) {
                totalDistributions = distributions.reduce((sum, d) => sum + (d.total_amount || 0), 0);
            }
        }

        res.json({ success: true, stats, totalTokensMinted, totalDistributions });

    } catch (error) {
        console.error("Error al obtener stats de inversores:", error);
        res.status(500).json({ error: error.message });
    }
};

export const getInvestorInvestments = async (req, res) => {
    try {
        const { investorId } = req.query;

        if (!investorId) {
            return res.status(400).json({ error: "investorId es obligatorio" });
        }

        // 1. Obtener inversiones del inversor
        const { data: investments, error: investmentsError } = await supabase
            .from('investments')
            .select('id, financing_id, amount, price, created_at')
            .eq('investor_id', investorId)
            .order('created_at', { ascending: false });

        if (investmentsError) throw new Error(investmentsError.message);
        if (!investments || investments.length === 0) {
            return res.json({ success: true, investments: [] });
        }

        // 2. Obtener datos de los financings
        const financingIds = [...new Set(investments.map(inv => inv.financing_id))];
        const { data: financings, error: financingsError } = await supabase
            .from('financings')
            .select('id, asset_id, price')
            .in('id', financingIds);

        if (financingsError) throw new Error(financingsError.message);

        // 3. Obtener datos de los assets
        const assetIds = [...new Set((financings ?? []).map(f => f.asset_id))];
        const { data: assets, error: assetsError } = await supabase
            .from('assets')
            .select('id, name, symbol')
            .in('id', assetIds);

        if (assetsError) throw new Error(assetsError.message);

        const financingMap = new Map((financings ?? []).map(f => [f.id, f]));
        const assetMap = new Map((assets ?? []).map(a => [a.id, a]));

        const result = investments.map(inv => {
            const financing = financingMap.get(inv.financing_id);
            const asset = financing ? assetMap.get(financing.asset_id) : null;
            return {
                ...inv,
                asset: asset ? { name: asset.name, symbol: asset.symbol } : { name: 'Desconocido', symbol: '?' },
            };
        });

        res.json({ success: true, investments: result });
    } catch (error) {
        console.error("Error al obtener inversiones del inversor:", error);
        res.status(500).json({ error: error.message });
    }
};

export const registerInvestor = async (req, res) => {
    try {
        const { investorData } = req.body;
        const fullName = `${investorData.first_name} ${investorData.last_name}`;

        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  🧾  REGISTRO DE INVERSOR`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  👤  Nombre  : ${fullName}`);
        console.log(`  🆔  ID      : ${investorData.id}`);
        console.log(`  🌍  País    : ${investorData.country}`);
        console.log(`${'─'.repeat(60)}`);

        // 1. Crear Wallet Inversor
        console.log(`  [1/4] 🔑  Generando clave privada (EOA)...`);
        const eoaPrivateKey = await generateNewKey();
        console.log(`         ✅  Private Key generada: ${eoaPrivateKey.slice(0, 8)}...${eoaPrivateKey.slice(-6)}`);
        console.log(`${'─'.repeat(60)}`);

        console.log(`  [2/4] 📬  Derivando dirección de cuenta...`);
        const investorSigner = await getEthersSigner(eoaPrivateKey);
        const investorAddress = await investorSigner.getAddress();
        console.log(`         ✅  Address  : ${investorAddress}`);
        console.log(`${'─'.repeat(60)}`);

        // 2. Desplegar Identidad ONCHAINID (Sovereign)
        console.log(`  [3/4] 🛡️  Configurando identidad T-REX...`);
        const identityAddress = await deployAndSetupIdentity(investorAddress);
        console.log(`         ✅  Identity : ${identityAddress}`);
        console.log(`${'─'.repeat(60)}`);

        // 3. Guardar en Supabase
        console.log(`  [4/4] 💾  Guardando inversor en base de datos...`);
        const encryptedPK = encryptPrivateKey(eoaPrivateKey);
        const { data, error } = await supabase
            .from('investors')
            .insert([{
                id: investorData.id,
                first_name: investorData.first_name,
                last_name: investorData.last_name,
                dni: investorData.dni,
                country: investorData.country,
                address_line: investorData.address_line,
                address: investorAddress,
                identity_address: identityAddress,
                encrypted_pk: encryptedPK,
                company_id: investorData.company_id
            }])
            .select();

        if (error) throw new Error(`Fallo en Supabase: ${error.message}`);
        console.log(`         ✅  Inversor guardado  — DB ID: ${data[0].id}`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  🎉  REGISTRO COMPLETADO: ${fullName}`);
        console.log(`      Wallet   : ${investorAddress}`);
        console.log(`      Identity : ${identityAddress}`);
        console.log(`${'═'.repeat(60)}\n`);

        res.json({
            success: true,
            investorId: data[0].id,
            identityAddress: identityAddress
        });
    } catch (error) {
        console.error("Error al registrar el inversor:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};
