import { ethers } from 'ethers';
import fs from 'fs';
import { provider } from '../services/blockchain.js';
import { supabase } from '../config/supabase.config.js';
import { getCompanyStoContract } from '../services/blockchain.js';
import dotenv from 'dotenv';
dotenv.config();

export const registerAsset = async (req, res) => {
    try {
        const PLATFORM_PK = process.env.PLATFORM_PK;
        const TREX_FACTORY_ADDRESS = process.env.TREX_FACTORY_ADDRESS;
        const platformWallet = new ethers.Wallet(PLATFORM_PK, provider);
        const PLATFORM_ADDRESS = platformWallet.address;
        console.log(`*** Backend operando con Plataforma: ${PLATFORM_ADDRESS}`);

        const { companyID, assetData } = req.body;
        console.log(`\n --- REGISTRANDO ACTIVO: ${assetData.name} ---`);

        // Obtenemos el Smart Account Signer de la empresa
        const { stoContract, ethersSigner, companyWalletAddress } = await getCompanyStoContract(companyID);

        // 1. Instanciamos el TREX Factory conectado al Signer de la PLATAFORMA (porque es el owner de la factoría)
        const factoryArtifact = JSON.parse(fs.readFileSync("./abis/TREXFactory.json", "utf8"));
        const trexFactory = new ethers.Contract(TREX_FACTORY_ADDRESS, factoryArtifact.abi, platformWallet);

        // 2. Llamamos a deployTREXSuite (Firma la Plataforma, pero el 'owner' será la empresa)
        const tokenDetails = {
            owner: companyWalletAddress, // El dueño del contrato será la Smart Account de la empresa
            name: assetData.name,
            symbol: assetData.symbol,
            decimals: 18,
            irs: ethers.ZeroAddress,
            ONCHAINID: ethers.ZeroAddress,
            irAgents: [companyWalletAddress], // La empresa es agente de su propio registro
            tokenAgents: [await stoContract.getAddress()],
            complianceModules: [],
            complianceSettings: [],
        };

        const claimDetails = {
            claimTopics: [1],
            issuers: [PLATFORM_ADDRESS],
            issuerClaims: [[1]]
        };

        const bytes4Random = ethers.randomBytes(4);
        const salt = ethers.solidityPackedKeccak256(["string", "string", "bytes4"], [assetData.name, assetData.symbol, bytes4Random]);

        console.log(`---- 1. Enviando transacción desde Plataforma para desplegar token a nombre de la empresa...`);

        const tx = await trexFactory.deployTREXSuite(
            salt,
            tokenDetails,
            claimDetails
        );
        console.log(`---- 2. Transacción enviada. Hash: ${tx.hash}. Esperando confirmación...`);
        await tx.wait();

        // 3. Extraemos la dirección del nuevo token
        const newTokenAddress = await trexFactory.getToken(salt);
        console.log(`---- 3. Token desplegado en la dirección: ${newTokenAddress}`);

        // 4. Guardar en Supabase
        const { data, error } = await supabase
            .from('assets')
            .insert([{
                type: assetData.type,
                region: assetData.region,
                status: "draft",
                description: assetData.description,
                profitability: assetData.profitability,
                name: assetData.name,
                symbol: assetData.symbol,
                address: newTokenAddress,
                company_id: companyID,
            }])
            .select();

        if (error) throw new Error(`Fallo en Supabase: ${error.message}`);
        console.log(`---- 4. Activo ${assetData.name} guardado en Supabase con ID: ${data[0].id}`);

        res.json({ success: true, tokenAddress: newTokenAddress, txHash: tx.hash });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getAssetInfo = async (req, res) => {
    try {
        const { assetId } = req.body;
        const { data, error } = await supabase
            .from('assets')
            .select('*')
            .eq('id', assetId)
            .single();

        if (error) throw error;
        res.json({ assetInfo: data });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};