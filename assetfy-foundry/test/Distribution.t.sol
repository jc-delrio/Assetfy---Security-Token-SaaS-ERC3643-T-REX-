// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import { Test } from "forge-std/Test.sol";
import { Distribution } from "../src/Distribution.sol";
import { EURDMock } from "../src/EURDMock.sol";

contract DistributionTest is Test {
    Distribution public distribution;
    EURDMock public eurd;

    // Definición de actores
    address public platform = address(0x1);
    address public company = address(0x2);
    address public investor1 = address(0x3);
    address public investor2 = address(0x4);
    address public stranger = address(0x5);

    // Simulación de proyectos
    address public mockProjectToken1 = address(0x6);
    address public mockProjectToken2 = address(0x7);

    function setUp() public {
        eurd = new EURDMock();
        distribution = new Distribution(platform, company, address(eurd));

        // Repartimos EURD a empresa
        eurd.mint(company, 1000000 * 10**18);
    }

    // ==========================================
    // 1. Comprobación de parámetros iniciales -> Direcciones y Roles
    // ==========================================

    function testInitialization() public view {
        assertEq(address(distribution.paymentToken()), address(eurd));
        assertEq(distribution.platformAddress(), platform);
        assertEq(distribution.companyAddress(), company);

        assertTrue(distribution.hasRole(distribution.PLATFORM(), platform));
        assertTrue(distribution.hasRole(distribution.COMPANY(), company));
        
        assertFalse(distribution.hasRole(distribution.PLATFORM(), stranger));
        assertFalse(distribution.hasRole(distribution.COMPANY(), stranger));
    }

    // ==========================================
    // 2. TESTS UNITARIOS
    // ==========================================

    // 2.1 Test pausar/despausar por plataforma
    function testPauseUnpauseByPlatform() public {
        vm.startPrank(platform);

        // Pausar el contrato
        distribution.pauseDistribution();
        assertTrue(distribution.paused());

        // Reanudar el contrato
        distribution.unpauseDistribution();
        assertFalse(distribution.paused());

        vm.stopPrank();
    }

    // 2.2 Test pausar/despausar por usuario no autorizado
    function testPauseUnpauseRevertsIfNotPlatform() public {
        vm.startPrank(stranger);
        vm.expectRevert(
            abi.encodePacked(
                "AccessControl: account ",
                vm.toString(stranger),
                " is missing role ",
                vm.toString(distribution.PLATFORM())
            )
        );
        distribution.pauseDistribution();
        vm.stopPrank();

        vm.startPrank(company);
        vm.expectRevert(
            abi.encodePacked(
                "AccessControl: account ",
                vm.toString(company),
                " is missing role ",
                vm.toString(distribution.PLATFORM())
            )
        );
        distribution.pauseDistribution();
        vm.stopPrank();
    }

    // Test generar distribución
    function testAddDistributionSuccess() public {
        address[] memory investors = new address[](2);
        investors[0] = investor1;
        investors[1] = investor2;

        uint256[] memory amounts = new uint256[](2);
        amounts[0] = 100 * 10**18;
        amounts[1] = 200 * 10**18;

        uint256 totalAmount = 300 * 10**18;

        vm.startPrank(company);
        eurd.approve(address(distribution), totalAmount);

        distribution.addDistribution(mockProjectToken1, investors, amounts);
        vm.stopPrank();

        //---------------- Comprobaciones Distribución ----------------
        (uint256 claim1, uint256 timestamp1) = distribution.distributions(mockProjectToken1, investor1);
        assertEq(claim1, 100 * 10**18);
        assertEq(timestamp1, block.timestamp);

        (uint256 claim2, uint256 timestamp2) = distribution.distributions(mockProjectToken1, investor2);
        assertEq(claim2, 200 * 10**18);
        assertEq(timestamp2, block.timestamp);

        assertEq(eurd.balanceOf(address(distribution)), totalAmount);
        //--------------------------------------------------------------------
    }

    // Test error por incohencia de arrays
    function testAddDistributionRevertsIfMismatchedLength() public {
        address[] memory investors = new address[](2);
        investors[0] = investor1;
        investors[1] = investor2;

        uint256[] memory amounts = new uint256[](1);
        amounts[0] = 100 * 10**18;

        vm.startPrank(company);
        eurd.approve(address(distribution), 100 * 10**18);

        vm.expectRevert(Distribution.ErrorLengthArrays.selector);
        distribution.addDistribution(mockProjectToken1, investors, amounts);
        vm.stopPrank();
    }

    // Test error añadir distribución por usuario no autorizado
    function testAddDistributionRevertsIfNotCompany() public {
        address[] memory investors = new address[](1);
        investors[0] = investor1;

        uint256[] memory amounts = new uint256[](1);
        amounts[0] = 100 * 10**18;

        vm.startPrank(stranger);
        vm.expectRevert(
            abi.encodePacked(
                "AccessControl: account ",
                vm.toString(stranger),
                " is missing role ",
                vm.toString(distribution.COMPANY())
            )
        );
        distribution.addDistribution(mockProjectToken1, investors, amounts);
        vm.stopPrank();
    }

    // Test de retiro exitoso
    function testWithdrawDistributionSuccess() public {
        address[] memory investors = new address[](1);
        investors[0] = investor1;
        uint256[] memory amounts = new uint256[](1);
        amounts[0] = 150 * 10**18;

        vm.startPrank(company);
        eurd.approve(address(distribution), 150 * 10**18);
        distribution.addDistribution(mockProjectToken1, investors, amounts);
        vm.stopPrank();

        vm.startPrank(investor1);
        distribution.withdrawDistribution(mockProjectToken1);
        vm.stopPrank();

        (uint256 claim, uint256 timestamp) = distribution.distributions(mockProjectToken1, investor1);
        assertEq(claim, 0);
        assertEq(timestamp, 0);
        assertEq(eurd.balanceOf(investor1), 150 * 10**18);
        assertEq(eurd.balanceOf(address(distribution)), 0);
    }

    // Test error: retiro sin distribución previa
    function testWithdrawDistributionRevertsIfNothingToWithdraw() public {
        vm.prank(investor1);
        vm.expectRevert(
            abi.encodeWithSelector(
                Distribution.ErrorNothingToWithdraw.selector,
                mockProjectToken1,
                investor1
            )
        );
        distribution.withdrawDistribution(mockProjectToken1);
    }

    // Test error: retiro con distribución pausada
    function testWithdrawDistributionRevertsIfPaused() public {
        address[] memory investors = new address[](1);
        investors[0] = investor1;
        uint256[] memory amounts = new uint256[](1);
        amounts[0] = 150 * 10**18;

        vm.startPrank(company);
        eurd.approve(address(distribution), 150 * 10**18);
        distribution.addDistribution(mockProjectToken1, investors, amounts);
        vm.stopPrank();

        vm.prank(platform);
        distribution.pauseDistribution();

        vm.prank(investor1);
        vm.expectRevert("Pausable: paused");
        distribution.withdrawDistribution(mockProjectToken1);
    }

    // Test retiro exitoso de múltiples distribuciones
    function testWithdrawMultipleSuccess() public {
        address[] memory investors = new address[](1);
        investors[0] = investor1;

        uint256[] memory amounts1 = new uint256[](1);
        amounts1[0] = 100 * 10**18;

        uint256[] memory amounts2 = new uint256[](1);
        amounts2[0] = 200 * 10**18;

        vm.startPrank(company);
        eurd.approve(address(distribution), 300 * 10**18);
        distribution.addDistribution(mockProjectToken1, investors, amounts1);
        distribution.addDistribution(mockProjectToken2, investors, amounts2);
        vm.stopPrank();

        address[] memory tokens = new address[](2);
        tokens[0] = mockProjectToken1;
        tokens[1] = mockProjectToken2;

        vm.startPrank(investor1);

        distribution.withdrawMultiple(tokens);
        vm.stopPrank();

        assertEq(eurd.balanceOf(investor1), 300 * 10**18);
        assertEq(eurd.balanceOf(address(distribution)), 0);

        (uint256 claim1, ) = distribution.distributions(mockProjectToken1, investor1);
        (uint256 claim2, ) = distribution.distributions(mockProjectToken2, investor1);
        assertEq(claim1, 0);
        assertEq(claim2, 0);
    }

    // Test retiro de fondos expirados
    function testReclaimExpiredFundsSuccess() public {
        address[] memory investors = new address[](2);
        investors[0] = investor1;
        investors[1] = investor2;

        uint256[] memory amounts = new uint256[](2);
        amounts[0] = 100 * 10**18;
        amounts[1] = 200 * 10**18;

        vm.startPrank(company);
        eurd.approve(address(distribution), 300 * 10**18);
        distribution.addDistribution(mockProjectToken1, investors, amounts);
        vm.stopPrank();

        // Expiración por 1 año
        vm.warp(block.timestamp + 366 days);

        // Reclamación por parte de la plataforma
        vm.startPrank(platform);

        distribution.reclaimExpiredFunds(mockProjectToken1, investors);
        vm.stopPrank();

        assertEq(eurd.balanceOf(platform), 300 * 10**18);
        assertEq(eurd.balanceOf(address(distribution)), 0);

        (uint256 claim1, ) = distribution.distributions(mockProjectToken1, investor1);
        (uint256 claim2, ) = distribution.distributions(mockProjectToken1, investor2);
        assertEq(claim1, 0);
        assertEq(claim2, 0);
    }

    // Test error: reclamación de fondos sin expiración
    function testReclaimExpiredFundsRevertsIfNoExpiredFunds() public {
        address[] memory investors = new address[](2);
        investors[0] = investor1;
        investors[1] = investor2;

        uint256[] memory amounts = new uint256[](2);
        amounts[0] = 100 * 10**18;
        amounts[1] = 200 * 10**18;

        vm.startPrank(company);
        eurd.approve(address(distribution), 300 * 10**18);
        distribution.addDistribution(mockProjectToken1, investors, amounts);
        vm.stopPrank();

        // Expiración de 364 días (no expirados)
        vm.warp(block.timestamp + 364 days);

        // Intento de reclamación por parte de la plataforma
        vm.prank(platform);
        vm.expectRevert(Distribution.ErrorNoExpiredFunds.selector);
        distribution.reclaimExpiredFunds(mockProjectToken1, investors);
    }

    // Test error: reclamación de fondos no realizada por la plataforma
    function testReclaimExpiredFundsRevertsIfNotPlatform() public {
        address[] memory investors = new address[](1);
        investors[0] = investor1;

        vm.startPrank(stranger);
        vm.expectRevert(
            abi.encodePacked(
                "AccessControl: account ",
                vm.toString(stranger),
                " is missing role ",
                vm.toString(distribution.PLATFORM())
            )
        );
        distribution.reclaimExpiredFunds(mockProjectToken1, investors);
        vm.stopPrank();
    }
}
