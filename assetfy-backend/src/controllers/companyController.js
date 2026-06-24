import { ethers } from 'ethers';
import fs from 'fs';
import { encryptPrivateKey } from '../utils/crypto.js';
import { generateNewKey, getEthersSigner } from '../services/account.service.js';
import { deployAndSetupIdentity } from '../services/contract-sto.service.js';
import { supabase } from '../config/supabase.config.js';
import slugify from 'slugify';
import dotenv from 'dotenv';
dotenv.config();

// Direccion de la stablecoin Mock EURD en la red sepolia
const EURD_ADDRESS = process.env.EURD_ADDRESS;

// Registro de empresas
export const registerCompany = async (req, res) => {
    try {
        const companyData = JSON.parse(req.body.companyData);
        const logoFile = req.file;

        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  🏢  REGISTRO DE EMPRESA`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  🏷️   Nombre  : ${companyData.company}`);
        console.log(`  🆔  ID      : ${companyData.id}`);

        // 1. Crear Wallet Empresa
        console.log(`  [1/6] 🔑  Generando clave privada (EOA)...`);
        const eoaPrivateKey = await generateNewKey();
        console.log(`         ✅  Private Key generada.`);

        console.log(`  [2/6] 📬  Derivando dirección de cuenta...`);
        const companySigner = await getEthersSigner(eoaPrivateKey);
        const companyAddress = await companySigner.getAddress();
        console.log(`         ✅  Company Wallet : ${companyAddress}`);

        // 3. Desplegar Identidad ONCHAINID para la empresa
        console.log(`  [3/6] 🛡️  Configurando identidad T-REX de la empresa...`);
        const identityAddress = await deployAndSetupIdentity(companyAddress);
        console.log(`         ✅  Identity : ${identityAddress}`);

        // 4. Desplegar Contrato STO asignando como owner a la plataforma (para funciones administrativas) y la empresa como rol Company (Control Access)
        console.log(`  [4/6] 📜  Desplegando contrato STO...`);
        const platformProvider = new ethers.JsonRpcProvider(process.env.RPC_URL);
        const platformSigner = new ethers.Wallet(process.env.PLATFORM_PK, platformProvider);
        const artifactJson = fs.readFileSync("./abis/CompanySTO.json", "utf8");
        const artifact = JSON.parse(artifactJson);

        const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode.object || artifact.bytecode, platformSigner);
        const stoContract = await factory.deploy(platformSigner.address, companyAddress, EURD_ADDRESS, { gasLimit: 6000000 });
        await stoContract.waitForDeployment();
        const stoAddress = await stoContract.getAddress();
        console.log(`         ✅  STO desplegado  : ${stoAddress}`);

        // 5. Desplegar Contrato Distribution 
        console.log(`  [5/6] 📜  Desplegando contrato Distribution...`);
        const distArtifactJson = fs.readFileSync("./abis/Distribution.json", "utf8");
        const distArtifact = JSON.parse(distArtifactJson);

        const distributionFactory = new ethers.ContractFactory(distArtifact.abi, distArtifact.bytecode.object || distArtifact.bytecode, platformSigner);
        const distributionContract = await distributionFactory.deploy(platformSigner.address, companyAddress, EURD_ADDRESS, { gasLimit: 6000000 });
        await distributionContract.waitForDeployment();
        const distributionAddress = await distributionContract.getAddress();
        console.log(`         ✅  Distribution desplegado  : ${distributionAddress}`);

        // 6. Guardar en Supabase
        console.log(`  [6/6] 💾  Guardando en base de datos...`);
        let logoUrl = null;
        if (logoFile) {
            const fileName = `${companyData.id}-logo`;
            const { error: storageError } = await supabase.storage
                .from("logo_companies")
                .upload(fileName, logoFile.buffer, {
                    contentType: logoFile.mimetype,
                    upsert: true,
                });

            if (!storageError) {
                const { data: urlData } = supabase.storage
                    .from("logo_companies")
                    .getPublicUrl(fileName);
                logoUrl = urlData.publicUrl;
            }
        }

        const encryptedPK = encryptPrivateKey(eoaPrivateKey);  // PrivateKey de empresa se almacena encriptada
        const { data, error } = await supabase
            .from('companies')
            .insert([{
                id: companyData.id,
                name: companyData.company,
                country: companyData.country,
                portal: slugify(companyData.company, {
                    lower: true,
                    strict: true
                }),
                color: "#62A885",
                logo: logoUrl,
                wallet: companyAddress,
                identity_address: identityAddress,
                encrypted_pk: encryptedPK,
                sto_address: stoAddress,
                distribution_address: distributionAddress
            }])
            .select();

        if (error) throw new Error(`Fallo en Supabase: ${error.message}`);

        console.log(`${'═'.repeat(60)}`);
        console.log(`  🎉  REGISTRO COMPLETADO: ${companyData.company}`);
        console.log(`      Wallet   : ${companyAddress}`);
        console.log(`      Identity : ${identityAddress}`);
        console.log(`      STO      : ${stoAddress}`);
        console.log(`      Distribution : ${distributionAddress}`);
        console.log(`${'═'.repeat(60)}\n`);

        res.json({
            success: true,
            companyId: data[0].id,
            companyWallet: companyAddress,
            identityAddress: identityAddress,
            stoAddress: stoAddress,
            distributionAddress: distributionAddress
        });

    } catch (error) {
        console.error("  ❌ Error en registro:", error);
        res.status(500).json({ error: error.message });
    }
};
