import { ethers } from 'ethers';
import fs from 'fs';
import { supabase } from '../config/supabase.config.js';
import { decryptPrivateKey } from '../utils/crypto.js';
import { getEthersSigner } from './account.service.ts';
import dotenv from 'dotenv';
dotenv.config();

export const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

// Cargamos el ABI una sola vez
const artifactJson = fs.readFileSync("./abis/CompanySTO.json", "utf8");
export const stoAbi = JSON.parse(artifactJson).abi;

/**
 * @notice Obtiene el contrato STO de una empresa conectado a su Smart Account de ZeroDev
 */
export async function getCompanyStoContract(companyId) {
    // 1. Obtener datos de Supabase
    const { data: company, error } = await supabase
        .from('companies')
        .select('encrypted_pk, sto_address')
        .eq('id', companyId)
        .single();

    if (error || !company) {
        throw new Error(`Empresa con ID ${companyId} no encontrada.`);
    }

    // 2. Desencriptar su llave y obtener el Signer de ZeroDev
    const rawPrivateKey = decryptPrivateKey(company.encrypted_pk);
    const ethersSigner = await getEthersSigner(rawPrivateKey);
    const companyWalletAddress = await ethersSigner.getAddress();

    // 3. Devolver contrato e información clave
    const stoContract = new ethers.Contract(company.sto_address, stoAbi, ethersSigner);

    return {
        stoContract,
        companyWalletAddress,
        ethersSigner
    };
}