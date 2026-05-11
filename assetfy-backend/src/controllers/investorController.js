import { encryptPrivateKey } from '../utils/crypto.js';
import { supabase } from '../config/supabase.config.js';
import { generateNewKey, getEthersSigner } from '../services/account.service.js';
import { deployAndSetupIdentity } from '../services/contract.service.js';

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
