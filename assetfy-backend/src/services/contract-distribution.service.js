import { ethers } from 'ethers';
import fs from 'fs';
import { supabase } from '../config/supabase.config.js';
import { decryptPrivateKey } from '../utils/crypto.js';
import { getEthersSigner } from './account.service.js';
import dotenv from 'dotenv';
dotenv.config();

// ABI de Distribution
const distributionArtifactJson = fs.readFileSync("./abis/Distribution.json", "utf8");
export const distributionAbi = JSON.parse(distributionArtifactJson).abi;

export const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

export async function getCompanyDistributionContract(companyId) {
    const { data: company, error } = await supabase
        .from('companies')
        .select('encrypted_pk, distribution_address')
        .eq('id', companyId)
        .single();
    if (error || !company) {
        throw new Error(`Empresa con ID ${companyId} no encontrada.`);
    }

    // Desencriptar clave privada
    const rawPrivateKey = decryptPrivateKey(company.encrypted_pk);
    const ethersSigner = await getEthersSigner(rawPrivateKey);
    const companyWalletAddress = await ethersSigner.getAddress();

    // Instanciar contrato usando la dirección del contrato Distribution desplegado
    const distributionContract = new ethers.Contract(
        company.distribution_address,
        distributionAbi,
        ethersSigner
    );
    return {
        companyWalletAddress,
        distributionContract
    };
}

export async function getInvestorDistributionContract(userId, tokenAddress) {
    // 1. Obtener inversor desde la tabla 'investors'
    const { data: investor, error: investorError } = await supabase
        .from('investors')
        .select('encrypted_pk')
        .eq('id', userId)
        .single();
    if (investorError || !investor) {
        throw new Error(`Inversor con ID ${userId} no encontrado.`);
    }

    // 2. Obtener el asset para asociarlo a la empresa
    const { data: asset, error: assetError } = await supabase
        .from('assets')
        .select('company_id')
        .ilike('address', tokenAddress)
        .single();
    if (assetError || !asset) {
        throw new Error(`Asset con dirección ${tokenAddress} no encontrado.`);
    }

    // 3. Obtener el contrato de distribución de la empresa
    const { data: company, error: companyError } = await supabase
        .from('companies')
        .select('distribution_address')
        .eq('id', asset.company_id)
        .single();
    if (companyError || !company) {
        throw new Error(`Empresa con ID ${asset.company_id} no encontrada.`);
    }

    // Desencriptar clave privada
    const rawPrivateKey = decryptPrivateKey(investor.encrypted_pk);
    const ethersSigner = await getEthersSigner(rawPrivateKey);
    const investorWalletAddress = await ethersSigner.getAddress();

    // Instanciar contrato usando la dirección del contrato Distribution desplegado por la empresa
    const distributionContract = new ethers.Contract(
        company.distribution_address,
        distributionAbi,
        ethersSigner
    );
    return {
        investorWalletAddress,
        distributionContract
    };
}