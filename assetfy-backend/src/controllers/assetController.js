import { ethers } from 'ethers';
import fs from 'fs';
import { provider, getCompanyStoContract, getPlatformIdentity } from '../services/contract-sto.service.js';
import { supabase } from '../config/supabase.config.js';
import dotenv from 'dotenv';
dotenv.config();

// Controlador para el registro de activos
// Permite desplegar el contrato del token ERC-3643 mediante FactoryTREX en la blockchain
// y guardar los datos en Supabase

export const registerAsset = async (req, res) => {
    try {
        // 1. Obtenemos las direcciones de plataforma y TREX Factory previamente desplegado
        const PLATFORM_PK = process.env.PLATFORM_PK;
        const TREX_FACTORY_ADDRESS = process.env.TREX_FACTORY_ADDRESS;
        const platformWallet = new ethers.Wallet(PLATFORM_PK, provider);
        const PLATFORM_ADDRESS = platformWallet.address;

        const { companyID, assetData } = req.body;

        // 2. Imprimimos en consola los datos del nuevo activo a desplegar
        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  🏗️   REGISTRO DE ACTIVO`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  📦  Nombre    : ${assetData.name}  (${assetData.symbol})`);
        console.log(`  🗂️   Tipo      : ${assetData.type}`);
        console.log(`  🌐  Región    : ${assetData.region}`);
        console.log(`  🏦  Empresa   : ${companyID}`);
        console.log(`  🔧  Plataforma: ${PLATFORM_ADDRESS}`);
        console.log(`${'─'.repeat(60)}`);

        // Accedemos al contrato STO e Identity con las credenciales (signer) de la empresa
        const { data: companyDB } = await supabase.from('companies').select('identity_address').eq('id', companyID).single();
        const { stoContract, companyWalletAddress } = await getCompanyStoContract(companyID);
        const companyIdentity = companyDB?.identity_address || ethers.ZeroAddress; // Si no tiene identidad, se le asigna la direccion cero

        // 1. Instanciamos el FactoryTREX con la firma de la plataforma
        const factoryArtifact = JSON.parse(fs.readFileSync("./abis/TREXFactory.json", "utf8"));
        const trexFactory = new ethers.Contract(TREX_FACTORY_ADDRESS, factoryArtifact.abi, platformWallet);

        // 2. Configuración detalles del token para deployTREXSuite
        const tokenDetails = {
            owner: companyWalletAddress, // La empresa se define como dueña del token
            name: assetData.name,
            symbol: assetData.symbol,
            decimals: 18,
            irs: ethers.ZeroAddress,
            ONCHAINID: companyIdentity, // Se asocia la identidad de la empresa 
            irAgents: [companyWalletAddress], // La empresa se establece como agente con autorización para añadir inversores a la lista
            tokenAgents: [await stoContract.getAddress()], // El contrato STO se vincula al token para que pueda gestionar las operaciones
            complianceModules: [],
            complianceSettings: [],
        };

        // Obtenemos la identidad de la plataforma
        const platformIdentity = await getPlatformIdentity();

        // Asignamos la identidad de la plataforma al claim para permitir su emisión. 
        // NOTA: En un entorno productivo el claim será un proveedor de IDENTIDAD y validador KYC
        const claimDetails = {
            claimTopics: [1],
            issuers: [platformIdentity],
            issuerClaims: [[1]]
        };

        // Generamos un salt aleatorio basado en el nombre, símbolo y un valor aleatorio de 4 bytes
        const bytes4Random = ethers.randomBytes(4);
        const salt = ethers.solidityPackedKeccak256(["string", "string", "bytes4"], [assetData.name, assetData.symbol, bytes4Random]);

        console.log(`  [1/4] 🚀  Enviando tx para desplegar token ERC-3643...`);
        console.log(`         ℹ️   Owner (empresa) : ${companyWalletAddress}`);
        const tx = await trexFactory.deployTREXSuite(salt, tokenDetails, claimDetails);
        console.log(`         ✅  Tx enviada — Hash: ${tx.hash}`);
        console.log(`${'─'.repeat(60)}`);

        console.log(`  [2/4] ⏳  Esperando confirmación on-chain...`);
        await tx.wait();
        console.log(`         ✅  Transacción confirmada`);
        console.log(`${'─'.repeat(60)}`);

        // 3. Dirección del nuevo token
        console.log(`  [3/4] 🔍  Recuperando dirección del token desplegado...`);
        const newTokenAddress = await trexFactory.getToken(salt);
        console.log(`         ✅  Token Address : ${newTokenAddress}`);
        console.log(`${'─'.repeat(60)}`);

        // 4. Guardar en Supabase
        console.log(`  [4/4] 💾  Guardando activo en base de datos...`);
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
                address: newTokenAddress.toLowerCase(),
                company_id: companyID,
            }])
            .select();

        if (error) throw new Error(`Fallo en Supabase: ${error.message}`);
        console.log(`         ✅  Activo guardado  — DB ID: ${data[0].id}`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`  🎉  ACTIVO REGISTRADO: ${assetData.name} (${assetData.symbol})`);
        console.log(`      Token  : ${newTokenAddress}`);
        console.log(`      Tx     : ${tx.hash}`);
        console.log(`${'═'.repeat(60)}\n`);

        res.json({ success: true, assetId: data[0].id, tokenAddress: newTokenAddress, txHash: tx.hash });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Subir imagen de portada del activo
export const uploadCoverImage = async (req, res) => {
    try {
        const { assetId } = req.body;
        const file = req.file;

        if (!assetId || !file) {
            return res.status(400).json({ error: "assetId y archivo son obligatorios" });
        }

        const fileExt = file.originalname.split(".").pop();
        const filePath = `${assetId}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
            .from("asset_cover_images")
            .upload(filePath, file.buffer, {
                contentType: file.mimetype,
                upsert: true,
            });

        if (uploadError) throw new Error(`Error al subir imagen: ${uploadError.message}`);

        const { data: urlData } = supabase.storage
            .from("asset_cover_images")
            .getPublicUrl(filePath);

        const { error: updateError } = await supabase
            .from("assets")
            .update({ cover_image: urlData.publicUrl })
            .eq("id", assetId);

        if (updateError) throw new Error(`Error al actualizar asset: ${updateError.message}`);

        res.json({ success: true, coverImageUrl: urlData.publicUrl });
    } catch (error) {
        console.error("Error al subir cover image:", error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener las inversiones en un activo
export const getAssetInvestments = async (req, res) => {
    try {
        const { assetId } = req.query;

        if (!assetId) {
            return res.status(400).json({ error: "assetId es obligatorio" });
        }

        // 1. Obtener financing IDs del asset
        const { data: financingData, error: financingError } = await supabase
            .from('financings')
            .select('id')
            .eq('asset_id', assetId);

        if (financingError) throw new Error(financingError.message);
        if (!financingData || financingData.length === 0) {
            return res.json({ success: true, investments: [] });
        }

        const financingIds = financingData.map(f => f.id);

        // 2. Obtener inversiones de esos financings
        const { data: investmentsData, error: investmentsError } = await supabase
            .from('investments')
            .select('id, investor_id, financing_id, amount, price, created_at')
            .in('financing_id', financingIds)
            .order('created_at', { ascending: false });

        if (investmentsError) throw new Error(investmentsError.message);
        if (!investmentsData || investmentsData.length === 0) {
            return res.json({ success: true, investments: [] });
        }

        // 3. Obtener datos de los inversores
        const investorIds = [...new Set(investmentsData.map(inv => inv.investor_id))];
        const { data: investorsData, error: investorsError } = await supabase
            .from('investors')
            .select('id, first_name, last_name, address')
            .in('id', investorIds);

        if (investorsError) throw new Error(investorsError.message);

        const investorMap = new Map(
            (investorsData ?? []).map(inv => [inv.id, { first_name: inv.first_name, last_name: inv.last_name, address: inv.address ?? '' }])
        );

        const investments = investmentsData.map(inv => ({
            ...inv,
            investor: investorMap.get(inv.investor_id) ?? { first_name: 'Desconocido', last_name: '' },
        }));

        res.json({ success: true, investments });
    } catch (error) {
        console.error("Error al obtener inversiones:", error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener información de un activo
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