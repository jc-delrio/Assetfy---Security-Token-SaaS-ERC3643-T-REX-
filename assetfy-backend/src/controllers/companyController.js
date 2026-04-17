import { ethers } from 'ethers';
import fs from 'fs';
import { encryptPrivateKey } from '../utils/crypto.js';
import { generateNewKey, getEthersSigner } from '../services/account.service.ts';
import { supabase } from '../config/supabase.config.js';
import dotenv from 'dotenv';
dotenv.config();

const EURD_ADDRESS = process.env.EURD_ADDRESS;

export const registerCompany = async (req, res) => {
    try {
        const { companyData } = req.body;
        console.log(`\n --- REGISTRANDO EMPRESA: ${companyData.company} ---`);

        // 1. Crear Wallet Empresa
        const eoaPrivateKey = await generateNewKey();
        console.log(`\n ----- Private Key creada para ${companyData.company}: ${eoaPrivateKey}`);

        // 3. Desplegar Contrato STO

        //Wallet de la Plataforma (EOA) para el despliegue
        const platformProvider = new ethers.JsonRpcProvider(process.env.RPC_URL);
        const platformSigner = new ethers.Wallet(process.env.PLATFORM_PK, platformProvider);
        const platformAddress = await platformSigner.getAddress();

        const artifactJson = fs.readFileSync("./abis/CompanySTO.json", "utf8");
        const artifact = JSON.parse(artifactJson);

        const signer = await getEthersSigner(eoaPrivateKey);
        const companyAddress = await signer.getAddress();
        console.log(`\n ----- Cuenta creada para ${companyData.company} en la dirección: ${companyAddress}`);

        const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode.object || artifact.bytecode, platformSigner);
        const stoContract = await factory.deploy(platformAddress, companyAddress, EURD_ADDRESS, { gasLimit: 6000000 });
        await stoContract.waitForDeployment();
        const stoAddress = await stoContract.getAddress();
        console.log(`\n ----- Contrato STO desplegado para ${companyData.company} en la dirección: ${stoAddress}`);

        // 4. Guardar en Supabase
        const encryptedPK = encryptPrivateKey(eoaPrivateKey);
        const { data, error } = await supabase
            .from('companies')
            .insert([{
                id: companyData.id,
                name: companyData.company,
                country: companyData.country,
                wallet: companyAddress,
                encrypted_pk: encryptedPK,
                sto_address: stoAddress
            }])
            .select();

        if (error) throw new Error(`Fallo en Supabase: ${error.message}`);

        console.log(`\n ----- Empresa ${companyData.company} guardada en Supabase con ID: ${data[0].id}, Wallet: ${companyAddress}, STO Address: ${stoAddress}`);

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
