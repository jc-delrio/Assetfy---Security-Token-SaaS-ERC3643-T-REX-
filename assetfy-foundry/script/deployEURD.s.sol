// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.17;

import { Script } from "forge-std/Script.sol";
import { console } from "forge-std/console.sol";
import { EURDMock } from "../src/EURDMock.sol";

contract DeployEURD is Script {
    function run() external {
        uint256 pk = 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80;
        vm.startBroadcast(pk);

        EURDMock paymentToken = new EURDMock();

        console.log("EURDMock desplegado en:", address(paymentToken));
        vm.stopBroadcast();
    }
}