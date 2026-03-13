import { ethers } from 'ethers';
import fs from 'fs';
import { supabase } from '../config/supabase.js';
import { decryptPrivateKey } from '../utils/crypto.js';
import dotenv from 'dotenv';
dotenv.config();

export const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

// Cargamos el ABI una sola vez en memoria al iniciar el servidor
const artifactJson = fs.readFileSync("./abis/CompanySTO.json", "utf8");
export const stoAbi = JSON.parse(artifactJson).abi;

/**
 * @notice Busca la empresa, desencripta su llave y devuelve el contrato STO listo para firmar
 */
export async function getCompanyStoContract(companyId) {
    // 1. Obtener datos de Supabase
    const { data: company, error } = await supabase
        .from('companies')
        .select('encrypted_pk, sto_address')
        .eq('id', companyId)
        .single();

    if (error || !company) throw new Error("Empresa no encontrada en la BD");

    // 2. Desencriptar clave privada
    const rawPrivateKey = decryptPrivateKey(company.encrypted_pk);

    // 3. Crear Wallet y Contrato
    const companyWallet = new ethers.Wallet(rawPrivateKey, provider);
    const stoContract = new ethers.Contract(company.sto_address, stoAbi, companyWallet);

    return { stoContract, companyWalletAddress: companyWallet.address };
}