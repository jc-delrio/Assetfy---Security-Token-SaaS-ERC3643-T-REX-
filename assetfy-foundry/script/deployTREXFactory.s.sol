// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import { Script } from "forge-std/Script.sol";
import { console } from "forge-std/console.sol";

// Importamos la Factoría y la Autoridad de Implementación
import { TREXFactory } from "@tokeny/erc3643/factory/TREXFactory.sol";
import { TREXImplementationAuthority } from "@tokeny/erc3643/proxy/authority/TREXImplementationAuthority.sol";
import { ITREXImplementationAuthority } from "@tokeny/erc3643/proxy/authority/ITREXImplementationAuthority.sol";

// Importamos los 6 contratos base (Las Implementaciones / Moldes)
import { Token } from "@tokeny/erc3643/token/Token.sol";
import { IdentityRegistry } from "@tokeny/erc3643/registry/implementation/IdentityRegistry.sol";
import { IdentityRegistryStorage } from "@tokeny/erc3643/registry/implementation/IdentityRegistryStorage.sol";
import { TrustedIssuersRegistry } from "@tokeny/erc3643/registry/implementation/TrustedIssuersRegistry.sol";
import { ClaimTopicsRegistry } from "@tokeny/erc3643/registry/implementation/ClaimTopicsRegistry.sol";
import { ModularCompliance } from "@tokeny/erc3643/compliance/modular/ModularCompliance.sol";

// Contratos de ONCHAINID necesarios para la gestión de identidades de empresas e inversores
import {IdFactory} from "@onchain-id/solidity/contracts/factory/IdFactory.sol";
import {Identity} from "@onchain-id/solidity/contracts/Identity.sol";
import {ImplementationAuthority as IdAuthority} from "@onchain-id/solidity/contracts/proxy/ImplementationAuthority.sol";

contract DeployTREXFactory is Script {
    function run() external {
        // La plataforma es quien despliega este contrato de factory, sobre el que se desplegarán los security tokens para ahorro de gas (patrón factory)
        uint256 deployerPrivateKey = vm.envUint("PLATFORM_PK");
        address deployer = vm.addr(deployerPrivateKey);

        console.log("Desplegando infraestructura T-REX con:", deployer);

        vm.startBroadcast(deployerPrivateKey);

        // 1. Desplegar los 6 contratos de implementación
        Token tokenImplementation = new Token();
        IdentityRegistry irImplementation = new IdentityRegistry();
        IdentityRegistryStorage irsImplementation = new IdentityRegistryStorage();
        TrustedIssuersRegistry tirImplementation = new TrustedIssuersRegistry();
        ClaimTopicsRegistry ctrImplementation = new ClaimTopicsRegistry();
        ModularCompliance mcImplementation = new ModularCompliance();

        console.log("1. Implementaciones desplegadas");

        // 2. Desplegar el Authority
        // El authority actúa como intermediario entre la factory y las implementaciones, gestionando las versiones
        // .... Parametro 1 [bool]: true: El contrato se define como master y permite crear nuevas versiones
        // .... Parametro 2 [address]: Se define la dirección del TREXFactory asociado -> En este paso aún no se ha desplegado FactoryTREX y se define provisionalmente como address(0)
        // .... Parametro 3 [address]: Se define la dirección del master (en este caso, la dirección de la plataforma)
        TREXImplementationAuthority authority = new TREXImplementationAuthority(true, address(0), deployer);

        // Definición de la primera versión
        ITREXImplementationAuthority.Version memory version = ITREXImplementationAuthority.Version({
            major: 1,
            minor: 0,
            patch: 0
        });
        
        // Asignación de contratos de implementación
        ITREXImplementationAuthority.TREXContracts memory contracts = ITREXImplementationAuthority.TREXContracts({
            tokenImplementation: address(tokenImplementation),
            ctrImplementation: address(ctrImplementation),
            irImplementation: address(irImplementation),
            irsImplementation: address(irsImplementation),
            tirImplementation: address(tirImplementation),
            mcImplementation: address(mcImplementation)
        });

        // Se establece la versión como activa y vigente
        authority.addAndUseTREXVersion(version, contracts);
        console.log("2. Authority configurado en:", address(authority));

        // 3. Desplegar la IdFactory para gestionar identidades de empresas e inversores (ONCHAINID)
        Identity identityImplementation = new Identity(deployer, true);
        IdAuthority idAuthority = new IdAuthority(address(identityImplementation));
        IdFactory idFactory = new IdFactory(address(idAuthority));
        console.log("3. IdFactory configurado en:", address(idFactory));

        // 4. Desplegar la FactoryTREX
        TREXFactory factory = new TREXFactory(address(authority), address(idFactory));

        // 5. Asignar la factoryTREX al authority y la IdFactory
        authority.setTREXFactory(address(factory));
        idFactory.addTokenFactory(address(factory));
        
        console.log("=========================================");
        console.log("TREX_FACTORY_ADDRESS:", address(factory));
        console.log("=========================================");

        vm.stopBroadcast();
    }
}