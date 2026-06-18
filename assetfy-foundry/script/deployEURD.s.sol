// SPDX-License-Identifier: Apache-2.0

// *************************************************
// Script para el despliegue del Token Mock EURD en la red sepolia
// *************************************************

pragma solidity ^0.8.17;

import { Script } from "forge-std/Script.sol";
import { console } from "forge-std/console.sol";
import { EURDMock } from "../src/EURDMock.sol";

contract DeployEURD is Script {
    function run() external {
        // La plataforma es quien despliega este contrato de payment token 
        uint256 pk = vm.envUint("PLATFORM_PK");
        vm.startBroadcast(pk);

        // Desplegamos el contrato EURDMock
        EURDMock paymentToken = new EURDMock();

        console.log("EURDMock desplegado en:", address(paymentToken));
        vm.stopBroadcast();
    }
}