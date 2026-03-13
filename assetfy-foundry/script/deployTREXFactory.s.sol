// SPDX-License-Identifier: MIT
pragma solidity 0.8.17;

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

// Contratos de ONCHAINID
import {IdFactory} from "@onchain-id/solidity/contracts/factory/IdFactory.sol";
import {Identity} from "@onchain-id/solidity/contracts/Identity.sol";
import {ImplementationAuthority as IdAuthority} from "@onchain-id/solidity/contracts/proxy/ImplementationAuthority.sol";

contract DeployTREXFactory is Script {
    function run() external {
        uint256 deployerPrivateKey = 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80;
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
        TREXImplementationAuthority authority = new TREXImplementationAuthority(true, address(0), deployer);

        ITREXImplementationAuthority.Version memory version = ITREXImplementationAuthority.Version({
            major: 1,
            minor: 0,
            patch: 0
        });
        
        ITREXImplementationAuthority.TREXContracts memory contracts = ITREXImplementationAuthority.TREXContracts({
            tokenImplementation: address(tokenImplementation),
            ctrImplementation: address(ctrImplementation),
            irImplementation: address(irImplementation),
            irsImplementation: address(irsImplementation),
            tirImplementation: address(tirImplementation),
            mcImplementation: address(mcImplementation)
        });

        authority.addAndUseTREXVersion(version, contracts);
        console.log("2. Authority configurado en:", address(authority));

        // 3. Desplegar la IdFactory
        Identity identityImplementation = new Identity(deployer, true);
        IdAuthority idAuthority = new IdAuthority(address(identityImplementation));
        IdFactory idFactory = new IdFactory(address(idAuthority));
        console.log("3. IdFactory configurado en:", address(idFactory));

        // 4. Desplegar la Factory
        TREXFactory factory = new TREXFactory(address(authority), address(idFactory));
        authority.setTREXFactory(address(factory));
        idFactory.addTokenFactory(address(factory));
        
        console.log("=========================================");
        console.log("TREX_FACTORY_ADDRESS:", address(factory));
        console.log("=========================================");

        vm.stopBroadcast();


    }
}