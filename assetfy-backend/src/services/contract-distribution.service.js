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

export async function getInvestorDistributionContract(userId) {
    const { data: user, error } = await supabase
        .from('users')
        .select('encrypted_pk, distribution_address')
        .eq('id', userId)
        .single();
    if (error || !user) {
        throw new Error(`Usuario con ID ${userId} no encontrado.`);
    }

    // Desencriptar clave privada
    const rawPrivateKey = decryptPrivateKey(user.encrypted_pk);
    const ethersSigner = await getEthersSigner(rawPrivateKey);
    const investorWalletAddress = await ethersSigner.getAddress();

    // Instanciar contrato usando la dirección del contrato Distribution desplegado
    const distributionContract = new ethers.Contract(
        user.distribution_address,
        distributionAbi,
        ethersSigner
    );
    return {
        investorWalletAddress,
        distributionContract
    };
}