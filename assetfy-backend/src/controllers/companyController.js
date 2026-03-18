import { ethers } from 'ethers';
import fs from 'fs';
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { supabase } from '../config/supabase.js';
import { encryptPrivateKey } from '../utils/crypto.js';
import { provider } from '../services/blockchain.js';
import dotenv from 'dotenv';
dotenv.config();

const PLATFORM_PK = process.env.PLATFORM_PK;
const EURD_ADDRESS = process.env.EURD_ADDRESS;
const platformWallet = new ethers.Wallet(PLATFORM_PK, provider);

export const registerCompany = async (req, res) => {
    try {
        const { company, country } = req.body;
        console.log(`\n --- REGISTRANDO EMPRESA: ${company} ---`);

        // 1. Crear Wallet ZeroDev (EOA subyacente simulado para Anvil)
        const eoaPrivateKey = generatePrivateKey();
        const account = privateKeyToAccount(eoaPrivateKey);
        const companyWalletAddress = account.address;

        // 2. Encriptar la clave privada con AES-256-GCM
        const encryptedPK = encryptPrivateKey(eoaPrivateKey);

        // 3. Precalcular STO Address
        const nonce = await platformWallet.getNonce();
        const predictedAddress = ethers.getCreateAddress({ from: platformWallet.address, nonce });

        // 4. Guardar en Supabase
        const { data, error } = await supabase
            .from('companies')
            .insert([{
                name: company,
                country: country,
                wallet: companyWalletAddress,
                encrypted_pk: encryptedPK,
                sto_address: predictedAddress
            }])
            .select();

        if (error) throw new Error(`Fallo en Supabase: ${error.message}`);
        console.log(`\n ----- Empresa ${company} guardada en Supabase con ID: ${data[0].id}, Wallet: ${companyWalletAddress}, STO Address: ${predictedAddress}`);

        // 5. Desplegar Contrato STO en Anvil
        const artifactJson = fs.readFileSync("./abis/CompanySTO.json", "utf8");
        const artifact = JSON.parse(artifactJson);
        const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode.object || artifact.bytecode, platformWallet);

        const stoContract = await factory.deploy(platformWallet.address, companyWalletAddress, EURD_ADDRESS);
        await stoContract.waitForDeployment();
        const stoAddress = await stoContract.getAddress();
        console.log(`\n ----- Contrato STO desplegado para ${company} en la dirección: ${stoAddress}`);

        res.json({
            success: true,
            companyId: data[0].id,
            companyWallet: companyWalletAddress,
            stoAddress: stoAddress
        });

        // 6. Actualizar STO Address en Supabase si es diferente a la calculada
        if (predictedAddress != stoAddress) {
            console.log(`\n ----- Actualizando STO Address en Supabase para ${company} a la dirección: ${stoAddress}`);
            const { data: updateData, error: updateError } = await supabase
                .from('companies')
                .update({ sto_address: stoAddress })
                .eq('id', updateData[0].id)
                .select();

            if (updateError) throw new Error(`Fallo en Supabase: ${updateError.message}`);
        }

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};