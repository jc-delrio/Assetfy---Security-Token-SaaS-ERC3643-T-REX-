import { ethers } from 'ethers';
import fs from 'fs';
import { supabase } from '../config/supabase.config.js';
import { decryptPrivateKey } from '../utils/crypto.js';
import { getEthersSigner } from './account.service.ts';
import dotenv from 'dotenv';
dotenv.config();

export const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

// Cargamos el ABI de STO
const stoArtifactJson = fs.readFileSync("./abis/CompanySTO.json", "utf8");
export const stoAbi = JSON.parse(stoArtifactJson).abi;

// Cargamos el ABI de PaymentToken
const paymentTokenArtifactJson = fs.readFileSync("./abis/EURD.json", "utf8");
export const paymentTokenAbi = JSON.parse(paymentTokenArtifactJson).abi;

/**
 * @notice Obtiene el contrato STO de una empresa conectado a su Smart Account de ZeroDev
 */
export async function getCompanyStoContract(companyId) {
    // 1. Obtener datos de Supabase
    const { data: company, error } = await supabase
        .from('companies')
        .select('sto_address, encrypted_pk')
        .eq('id', companyId)
        .single();

    if (error || !company) {
        throw new Error(`Empresa con ID ${companyId} no encontrada.`);
    }

    // 2. Desencriptar su llave y obtener el Signer de ZeroDev
    const rawPrivateKey = decryptPrivateKey(company.encrypted_pk);
    const ethersSigner = await getEthersSigner(rawPrivateKey);
    const companyWalletAddress = await ethersSigner.getAddress();

    // 3. Devolver contrato
    const stoContract = new ethers.Contract(company.sto_address, stoAbi, ethersSigner);

    return {
        companyWalletAddress,
        stoContract
    };
}

export async function getInvestorContracts(companyId, userId) {
    const { data: investor, error } = await supabase
        .from('investors')
        .select('encrypted_pk')
        .eq('id', userId)
        .single();

    if (error || !investor) {
        throw new Error(`Inversor con ID ${userId} no encontrado.`);
    }

    // 2. Desencriptar su llave y obtener el Signer de ZeroDev
    const rawPrivateKey = decryptPrivateKey(investor.encrypted_pk);
    const ethersSigner = await getEthersSigner(rawPrivateKey);
    const investorWalletAddress = await ethersSigner.getAddress();

    // 3. Devolver contratos
    const paymentTokenContract = new ethers.Contract(process.env.EURD_ADDRESS, paymentTokenAbi, ethersSigner);

    const { data: company, error: stoError } = await supabase
        .from('companies')
        .select('sto_address')
        .eq('id', companyId)
        .single();

    if (stoError || !company) {
        throw new Error(`Empresa con ID ${companyId} no encontrada.`);
    }

    const stoContract = new ethers.Contract(company.sto_address, stoAbi, ethersSigner);

    return {
        investorWalletAddress,
        paymentTokenContract,
        stoContract
    };
}