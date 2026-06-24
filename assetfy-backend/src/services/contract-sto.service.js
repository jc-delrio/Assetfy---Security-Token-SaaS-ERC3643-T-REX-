import { ethers } from 'ethers';
import fs from 'fs';
import { supabase } from '../config/supabase.config.js';
import { decryptPrivateKey } from '../utils/crypto.js';
import { getEthersSigner } from './account.service.js';
import dotenv from 'dotenv';
dotenv.config();

export const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

// Cargamos el ABI de STO
const stoArtifactJson = fs.readFileSync("./abis/CompanySTO.json", "utf8");
export const stoAbi = JSON.parse(stoArtifactJson).abi;

// Cargamos el ABI de PaymentToken
const paymentTokenArtifactJson = fs.readFileSync("./abis/EURD.json", "utf8");
export const paymentTokenAbi = JSON.parse(paymentTokenArtifactJson).abi;

// Cargamos los ABIs de T-REX e Identity
const tokenArtifact = JSON.parse(fs.readFileSync("./abis/Token.json", "utf8"));
export const tokenAbi = tokenArtifact.abi;

const irArtifact = JSON.parse(fs.readFileSync("./abis/IdentityRegistry.json", "utf8"));
export const identityRegistryAbi = irArtifact.abi;

const identityArtifact = JSON.parse(fs.readFileSync("./abis/Identity.json", "utf8"));
export const identityAbi = identityArtifact.abi;
export const identityBytecode = identityArtifact.bytecode.object;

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

/**
 * @notice Gestiona el permiso (allowance) de un token de forma eficiente
 * @param tokenContract Instancia del contrato del token (debe tener un signer conectado)
 * @param ownerAddress Dirección que otorga el permiso (el inversor)
 * @param spenderAddress Dirección que recibe el permiso (el contrato STO)
 * @param amount Cantidad necesaria en wei
 */
export async function ensureAllowance(
    tokenContract,
    ownerAddress,
    spenderAddress,
    amount
) {
    console.log(`  [Allowance] 🧐 Comprobando permiso actual...`);
    const currentAllowance = await tokenContract.allowance(ownerAddress, spenderAddress);

    if (currentAllowance >= amount) {
        console.log(`         ✅ Permiso suficiente (Actual: ${currentAllowance.toString()} wei).`);
        return;
    }

    if (currentAllowance > 0n) {
        console.log(`         ⚠️  Permiso insuficiente. Cancelando anterior para evitar errores...`);
        const txReset = await tokenContract.approve(spenderAddress, 0);
        await txReset.wait();
    }

    console.log(`         🚀 Solicitando aprobación de ${amount.toString()} wei...`);
    const tx = await tokenContract.approve(spenderAddress, amount);
    await tx.wait();
    console.log(`         ✅ Permiso actualizado.`);
}

/**
 * @notice Verifica la identidad de un inversor, desplegando un contrato Identity si es necesario
 * e inyectando un Claim de KYC firmado por la/**
 * @notice Despliega y configura un contrato Identity (ONCHAINID) para un inversor.
 * Se realiza desde la Plataforma (EOA) para evitar limitaciones de Smart Accounts.
 */
/**
 * @notice Obtiene o despliega la identidad de la plataforma.
 * Es necesaria para actuar como Claim Issuer oficial.
 */
export async function getPlatformIdentity() {
    if (process.env.PLATFORM_IDENTITY_ADDRESS) {
        return process.env.PLATFORM_IDENTITY_ADDRESS;
    }

    console.log(`  [Platform] 🛡️  No se detectó identidad de plataforma. Desplegando...`);
    const platformWallet = new ethers.Wallet(process.env.PLATFORM_PK, provider);
    const formattedBytecode = identityBytecode.startsWith('0x') ? identityBytecode : `0x${identityBytecode}`;
    const identityFactory = new ethers.ContractFactory(identityAbi, formattedBytecode, platformWallet);

    const identityContract = await identityFactory.deploy(platformWallet.address, false);
    await identityContract.waitForDeployment();
    const address = await identityContract.getAddress();

    console.log(`  [Platform] ✅ Identidad desplegada en: ${address}`);
    console.log(`  [Platform] ⚠️  POR FAVOR, AÑADE ESTO A TU .ENV: PLATFORM_IDENTITY_ADDRESS=${address}`);

    // Inyectamos dinámicamente para esta sesión
    process.env.PLATFORM_IDENTITY_ADDRESS = address;
    return address;
}

export async function deployAndSetupIdentity(investorAddress) {
    const platformIdentity = await getPlatformIdentity();
    console.log(`  [Identity] 🏗️  Desplegando contrato ONCHAINID para ${investorAddress}...`);

    const platformWallet = new ethers.Wallet(process.env.PLATFORM_PK, provider);

    try {
        // 1. Obtener la IdFactory desde el TREXFactory
        console.log(`  [Identity] 🔍 Obteniendo IdFactory desde TREXFactory...`);
        const trexFactoryAbi = ["function getIdFactory() external view returns (address)"];
        const trexFactoryContract = new ethers.Contract(process.env.TREX_FACTORY_ADDRESS, trexFactoryAbi, platformWallet);
        const idFactoryAddress = await trexFactoryContract.getIdFactory();
        console.log(`  [Identity] 🏭 IdFactory encontrada en: ${idFactoryAddress}`);

        // 2. Desplegar el IdentityProxy a través de la IdFactory
        const idFactoryAbi = [
            "function createIdentityWithManagementKeys(address _wallet, string memory _salt, bytes32[] memory _managementKeys) external returns (address)",
            "function getIdentity(address _wallet) external view returns (address)"
        ];
        const idFactoryContract = new ethers.Contract(idFactoryAddress, idFactoryAbi, platformWallet);

        console.log(`  [Identity] 🚀 Enviando tx createIdentityWithManagementKeys via IdFactory...`);
        const platformKey = ethers.keccak256(ethers.AbiCoder.defaultAbiCoder().encode(["address"], [platformWallet.address]));
        const salt = investorAddress.toLowerCase();

        const txDeploy = await idFactoryContract.createIdentityWithManagementKeys(
            investorAddress,
            salt,
            [platformKey],
            { gasLimit: 800000 }
        );
        await txDeploy.wait();

        const identityAddress = await idFactoryContract.getIdentity(investorAddress);
        console.log(`  [Identity] ✅ Nuevo contrato Proxy en: ${identityAddress}`);

        const identityContract = new ethers.Contract(identityAddress, identityAbi, platformWallet);

        // 3. Inyectar Claim de KYC
        console.log(`  [Identity] 🖋️  Generando hash de Claim...`);
        const claimTopic = 1;
        const claimData = ethers.keccak256(ethers.toUtf8Bytes("VERIFIED_BY_PLATFORM"));
        const hashToSign = ethers.keccak256(ethers.AbiCoder.defaultAbiCoder().encode(["address", "uint256", "bytes"], [identityAddress, claimTopic, claimData]));
        const signature = await platformWallet.signMessage(ethers.toBeArray(hashToSign));

        console.log(`  [Identity] 🚀 Enviando tx addClaim...`);
        // El emisor debe ser el contrato Identity de la plataforma para pasar la validación
        const txClaim = await identityContract.addClaim(claimTopic, 1, platformIdentity, signature, claimData, "", { gasLimit: 500000 });
        await txClaim.wait();
        console.log(`  [Identity] ✅ Claim de KYC añadido.`);

        // 4. Añadir al INVERSOR como MANAGEMENT KEY
        console.log(`  [Identity] 🔑 Calculando investorKey para ${investorAddress}...`);
        const investorKey = ethers.keccak256(ethers.AbiCoder.defaultAbiCoder().encode(["address"], [investorAddress]));

        console.log(`  [Identity] 🚀 Enviando tx addKey...`);
        const txKey = await identityContract.addKey(investorKey, 1, 1, { gasLimit: 300000 });
        await txKey.wait();
        console.log(`  [Identity] ✅ Inversor autorizado como dueño.`);

        return identityAddress;
    } catch (error) {
        console.error(`  [Identity] ❌ Error en el proceso de configuración:`, error);
        if (error.transaction) {
            console.error(`  [Identity] ℹ️  Data de la tx fallida: ${error.transaction.data}`);
        }
        throw error;
    }
}


/**
 * @notice Verifica la identidad de un inversor en el registro de un Token específico.
 * Si no tiene identidad en la DB, la despliega. Si la tiene, solo la registra en el T-REX.
 */
export async function verifyInvestorIdentity(tokenAddress, investorAddress, companyId) {
    // 1. Obtener identidad desde Supabase
    let { data: investor } = await supabase
        .from('investors')
        .select('id, identity_address')
        .ilike('address', investorAddress)
        .single();

    let identityAddress = investor?.identity_address;

    // 2. Si no tiene identidad (usuario antiguo), la desplegamos ahora
    if (!identityAddress) {
        console.log(`  [Identity] ℹ️ Inversor sin identidad en DB. Desplegando ahora...`);
        identityAddress = await deployAndSetupIdentity(investorAddress);

        // Actualizar DB
        await supabase.from('investors').update({ identity_address: identityAddress }).eq('id', investor.id);
    }

    // 3. Obtener Signer de la empresa (SCA) para interactuar con el registro de T-REX
    const { data: company } = await supabase.from('companies').select('encrypted_pk').eq('id', companyId).single();
    const companyScaSigner = await getEthersSigner(decryptPrivateKey(company.encrypted_pk));

    // 4. Comprobar si ya está en el registro de este Token
    const tokenContract = new ethers.Contract(tokenAddress, tokenAbi, companyScaSigner);
    const irAddress = await tokenContract.identityRegistry();
    const irContract = new ethers.Contract(irAddress, identityRegistryAbi, companyScaSigner);

    const registeredIdentity = await irContract.identity(investorAddress);

    if (registeredIdentity === ethers.ZeroAddress || registeredIdentity === investorAddress) {
        console.log(`  [Identity] 📝 Registrando identidad ${identityAddress} en el T-REX del token...`);

        if (registeredIdentity === investorAddress) {
            console.log(`  [Identity] 🔄 Actualizando registro de EOA a Contrato...`);
            await (await irContract.updateIdentity(investorAddress, identityAddress)).wait();
        } else {
            // País 724 (España) por defecto
            await (await irContract.registerIdentity(investorAddress, identityAddress, 724)).wait();
        }
        console.log(`  [Identity] ✅ Registro completado.`);
    } else {
        console.log(`  [Identity] ✅ El inversor ya está registrado con identidad: ${registeredIdentity}`);
    }

    // 5. Verificación final de cumplimiento
    const isVerified = await irContract.isVerified(investorAddress);
    if (!isVerified) {
        throw new Error("El inversor tiene identidad pero no pasa el filtro isVerified del Token.");
    }
}


