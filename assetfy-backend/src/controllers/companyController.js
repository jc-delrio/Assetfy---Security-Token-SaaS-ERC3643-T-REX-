import { ethers } from 'ethers';
import fs from 'fs';
import { encryptPrivateKey } from '../utils/crypto.js';
import { generateNewKey, getEthersSigner } from '../services/account.service.ts';
import { supabase } from '../config/supabase.config.js';
import slugify from 'slugify';
import dotenv from 'dotenv';
dotenv.config();

const EURD_ADDRESS = process.env.EURD_ADDRESS;

export const registerCompany = async (req, res) => {
    try {
        const companyData = JSON.parse(req.body.companyData);
        const logoFile = req.file;

        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  🏢  REGISTRO DE EMPRESA`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  🏷️   Nombre  : ${companyData.company}`);
        console.log(`  🆔  ID      : ${companyData.id}`);
        console.log(`  🌍  País    : ${companyData.country}`);
        console.log(`${'─'.repeat(60)}`);

        // 1. Crear Wallet Empresa
        console.log(`  [1/4] 🔑  Generando clave privada (EOA)...`);
        const eoaPrivateKey = await generateNewKey();
        console.log(`         ✅  Private Key generada: ${eoaPrivateKey.slice(0, 8)}...${eoaPrivateKey.slice(-6)}`);
        console.log(`${'─'.repeat(60)}`);

        // Wallet de la Plataforma (EOA) para el despliegue de STO
        const platformProvider = new ethers.JsonRpcProvider(process.env.RPC_URL);
        const platformSigner = new ethers.Wallet(process.env.PLATFORM_PK, platformProvider);
        const platformAddress = await platformSigner.getAddress();

        const artifactJson = fs.readFileSync("./abis/CompanySTO.json", "utf8");
        const artifact = JSON.parse(artifactJson);

        console.log(`  [2/4] 📬  Derivando dirección de cuenta...`);
        const companySigner = await getEthersSigner(eoaPrivateKey);
        const companyAddress = await companySigner.getAddress();
        console.log(`         ✅  Company Wallet : ${companyAddress}`);
        console.log(`         ℹ️   Platform Addr  : ${platformAddress}`);
        console.log(`${'─'.repeat(60)}`);

        // 3. Desplegar Contrato STO
        console.log(`  [3/4] 📜  Desplegando contrato STO...`);
        const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode.object || artifact.bytecode, platformSigner);
        const stoContract = await factory.deploy(platformAddress, companyAddress, EURD_ADDRESS, { gasLimit: 6000000 });
        await stoContract.waitForDeployment();
        const stoAddress = await stoContract.getAddress();
        console.log(`         ✅  STO desplegado  : ${stoAddress}`);
        console.log(`${'─'.repeat(60)}`);

        // 4. Guardar en Supabase
        console.log(`  [4/4] 💾  Guardando empresa en base de datos...`);
        let logoUrl = null;
        if (logoFile) {
            const fileName = `${companyData.id}-logo`;
            const { error: storageError } = await supabase.storage
                .from("logo_companies")
                .upload(fileName, logoFile.buffer, {
                    contentType: logoFile.mimetype,
                    upsert: true,
                });

            if (!storageError) {
                const { data: urlData } = supabase.storage
                    .from("logo_companies")
                    .getPublicUrl(fileName);
                logoUrl = urlData.publicUrl;
            }
        }

        const encryptedPK = encryptPrivateKey(eoaPrivateKey);
        const { data, error } = await supabase
            .from('companies')
            .insert([{
                id: companyData.id,
                name: companyData.company,
                country: companyData.country,
                portal: slugify(companyData.company, {
                    lower: true,
                    strict: true  
                }),
                color: "#62A885",
                logo: logoUrl,
                wallet: companyAddress,
                encrypted_pk: encryptedPK,
                sto_address: stoAddress
            }])
            .select();

        if (error) throw new Error(`Fallo en Supabase: ${error.message}`);
        console.log(`         ✅  Empresa guardada  — DB ID: ${data[0].id}`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  🎉  REGISTRO COMPLETADO: ${companyData.company}`);
        console.log(`      Wallet : ${companyAddress}`);
        console.log(`      STO    : ${stoAddress}`);
        console.log(`${'═'.repeat(60)}\n`);

        res.json({
            success: true,
            companyId: data[0].id,
            companyWallet: companyAddress,
            stoAddress: stoAddress
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
