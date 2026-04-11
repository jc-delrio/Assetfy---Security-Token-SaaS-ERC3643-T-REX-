import { ethers } from 'ethers';
import fs from 'fs';
import { provider } from '../services/blockchain.js';
import { supabase } from '../config/supabase.js';
import { getCompanyStoContract } from '../services/blockchain.js';
import dotenv from 'dotenv';
dotenv.config();

const PLATFORM_PK = process.env.PLATFORM_PK;
const TREX_FACTORY_ADDRESS = process.env.TREX_FACTORY_ADDRESS;
const platformWallet = new ethers.Wallet(PLATFORM_PK, provider);
console.log(`Backend conectado usando la cuenta: ${platformWallet.address}`);

export const registerAsset = async (req, res) => {
    try {
        const { companyID, assetData } = req.body;
        console.log(`\n --- REGISTRANDO ACTIVO: ${assetData.name} ---`);

        const { stoContract } = await getCompanyStoContract(companyID);

        // 1. Instanciamos el TREX Factory
        const factoryArtifact = JSON.parse(fs.readFileSync("./abis/TREXFactory.json", "utf8"));
        const trexFactory = new ethers.Contract(TREX_FACTORY_ADDRESS, factoryArtifact.abi, platformWallet);

        // 2. Llamamos a deployTREXSuite (El STO debe ser agente)
        const tokenDetails = {
            owner: platformWallet.address, // El dueño del contrato
            name: assetData.name,
            symbol: assetData.symbol,
            decimals: 18,
            irs: ethers.ZeroAddress, // Identity Registry Storage
            ONCHAINID: ethers.ZeroAddress, // ID del token
            irAgents: [platformWallet.address],
            tokenAgents: [stoContract],
            complianceModules: [],
            complianceSettings: [],
        };

        // ==========================================
        // 2. Preparar los Detalles de Claims (KYC/AML)
        // ==========================================
        const claimDetails = {
            claimTopics: [1],
            issuers: [platformWallet.address],
            issuerClaims: [[1]]
        };

        const bytes4Random = ethers.randomBytes(4);
        const salt = ethers.solidityPackedKeccak256(["string", "string", "bytes4"], [assetData.name, assetData.symbol, bytes4Random]);
        //const salt = `token_rwa_${Date.now()}`;
        console.log(`Enviando transacción para desplegar token con salt: "${salt}"...`);

        const tx = await trexFactory.deployTREXSuite(
            salt,
            tokenDetails,
            claimDetails
        );
        await tx.wait();
        console.log(`Transacción enviada. Hash: ${tx.hash}`);

        // 3. Extraemos la dirección del nuevo token
        const newTokenAddress = await trexFactory.getToken(salt);
        console.log(`Token desplegado en la dirección: ${newTokenAddress}`);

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
        console.log(`\n ----- Activo ${assetData.name} guardado en Supabase con ID: ${data[0].id}`);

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