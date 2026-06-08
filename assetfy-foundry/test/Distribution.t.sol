// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import { Test } from "forge-std/Test.sol";
import { Distribution } from "../src/Distribution.sol";
import { EURDMock } from "../src/EURDMock.sol";

contract DistributionTest is Test {
    Distribution public distribution;
    EURDMock public eurd;

    // Roles and address helpers
    address public platform = vm.addr(1);
    address public company = vm.addr(2);
    address public investor1 = vm.addr(3);
    address public investor2 = vm.addr(4);
    address public stranger = vm.addr(5);

    // Dummy ERC20 token address for asset mapping
    address public mockProjectToken1 = vm.addr(6);
    address public mockProjectToken2 = vm.addr(7);

    function setUp() public {
        // Deploy payment token
        eurd = new EURDMock();

        // Deploy Distribution contract
        distribution = new Distribution(platform, company, address(eurd));

        // Mint EURD to company for funding distributions
        eurd.mint(company, 1000000 * 10**18);
    }

    // ==========================================
    // 1. CONSTRUCTOR AND ROLES TESTS
    // ==========================================

    function testInitialization() public {
        assertEq(address(distribution.paymentToken()), address(eurd));
        assertEq(distribution.platformAddress(), platform);
        assertEq(distribution.companyAddress(), company);

        assertTrue(distribution.hasRole(distribution.PLATFORM(), platform));
        assertTrue(distribution.hasRole(distribution.COMPANY(), company));
        
        assertFalse(distribution.hasRole(distribution.PLATFORM(), stranger));
        assertFalse(distribution.hasRole(distribution.COMPANY(), stranger));
    }

    // ==========================================
    // 2. PAUSE / UNPAUSE TESTS
    // ==========================================

    function testPauseUnpauseByPlatform() public {
        vm.startPrank(platform);

        // Pause the contract
        vm.expectEmit(true, true, true, true);
        emit Distribution.DistributionPaused(address(distribution), block.timestamp);
        distribution.pauseDistribution();
        assertTrue(distribution.paused());

        // Unpause the contract
        vm.expectEmit(true, true, true, true);
        emit Distribution.DistributionUnpaused(address(distribution), block.timestamp);
        distribution.unpauseDistribution();
        assertFalse(distribution.paused());

        vm.stopPrank();
    }

    function testPauseUnpauseRevertsIfNotPlatform() public {
        vm.prank(stranger);
        // Standard AccessControl revert
        vm.expectRevert(
            abi.encodePacked(
                "AccessControl: account ",
                vm.toString(stranger),
                " is missing role ",
                vm.toString(distribution.PLATFORM())
            )
        );
        distribution.pauseDistribution();

        vm.prank(company);
        vm.expectRevert(
            abi.encodePacked(
                "AccessControl: account ",
                vm.toString(company),
                " is missing role ",
                vm.toString(distribution.PLATFORM())
            )
        );
        distribution.pauseDistribution();
    }

    // ==========================================
    // 3. ADD DISTRIBUTION TESTS
    // ==========================================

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

        vm.expectEmit(true, true, true, true);
        emit Distribution.DistributionAdded(mockProjectToken1, investors, amounts, block.timestamp);

        distribution.addDistribution(mockProjectToken1, investors, amounts);
        vm.stopPrank();

        // Verify state updates
        (uint256 claim1, uint256 timestamp1) = distribution.distributions(mockProjectToken1, investor1);
        assertEq(claim1, 100 * 10**18);
        assertEq(timestamp1, block.timestamp);

        (uint256 claim2, uint256 timestamp2) = distribution.distributions(mockProjectToken1, investor2);
        assertEq(claim2, 200 * 10**18);
        assertEq(timestamp2, block.timestamp);

        assertEq(eurd.balanceOf(address(distribution)), totalAmount);
    }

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

    function testAddDistributionRevertsIfNotCompany() public {
        address[] memory investors = new address[](1);
        investors[0] = investor1;

        uint256[] memory amounts = new uint256[](1);
        amounts[0] = 100 * 10**18;

        vm.prank(stranger);
        vm.expectRevert(
            abi.encodePacked(
                "AccessControl: account ",
                vm.toString(stranger),
                " is missing role ",
                vm.toString(distribution.COMPANY())
            )
        );
        distribution.addDistribution(mockProjectToken1, investors, amounts);
    }

    // ==========================================
    // 4. WITHDRAW DISTRIBUTION TESTS
    // ==========================================

    function testWithdrawDistributionSuccess() public {
        // First add distribution
        address[] memory investors = new address[](1);
        investors[0] = investor1;
        uint256[] memory amounts = new uint256[](1);
        amounts[0] = 150 * 10**18;

        vm.startPrank(company);
        eurd.approve(address(distribution), 150 * 10**18);
        distribution.addDistribution(mockProjectToken1, investors, amounts);
        vm.stopPrank();

        // Perform withdraw
        vm.startPrank(investor1);
        vm.expectEmit(true, true, true, true);
        emit Distribution.DistributionWithdrawn(mockProjectToken1, investor1, 150 * 10**18, block.timestamp);
        
        distribution.withdrawDistribution(mockProjectToken1);
        vm.stopPrank();

        // Verify state is cleared
        (uint256 claim, uint256 timestamp) = distribution.distributions(mockProjectToken1, investor1);
        assertEq(claim, 0);
        assertEq(timestamp, 0);

        // Verify payment token balance
        assertEq(eurd.balanceOf(investor1), 150 * 10**18);
        assertEq(eurd.balanceOf(address(distribution)), 0);
    }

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

    function testWithdrawDistributionRevertsIfPaused() public {
        // Add distribution
        address[] memory investors = new address[](1);
        investors[0] = investor1;
        uint256[] memory amounts = new uint256[](1);
        amounts[0] = 150 * 10**18;

        vm.startPrank(company);
        eurd.approve(address(distribution), 150 * 10**18);
        distribution.addDistribution(mockProjectToken1, investors, amounts);
        vm.stopPrank();

        // Pause by platform
        vm.prank(platform);
        distribution.pauseDistribution();

        // Attempt withdraw
        vm.prank(investor1);
        vm.expectRevert("Pausable: paused");
        distribution.withdrawDistribution(mockProjectToken1);
    }

    // ==========================================
    // 5. WITHDRAW MULTIPLE TESTS
    // ==========================================

    function testWithdrawMultipleSuccess() public {
        // Add distributions for multiple tokens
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

        // Withdraw multiple
        address[] memory tokens = new address[](2);
        tokens[0] = mockProjectToken1;
        tokens[1] = mockProjectToken2;

        vm.startPrank(investor1);
        // Expect two withdraw events
        vm.expectEmit(true, true, true, true);
        emit Distribution.DistributionWithdrawn(mockProjectToken1, investor1, 100 * 10**18, block.timestamp);
        
        vm.expectEmit(true, true, true, true);
        emit Distribution.DistributionWithdrawn(mockProjectToken2, investor1, 200 * 10**18, block.timestamp);

        distribution.withdrawMultiple(tokens);
        vm.stopPrank();

        // Verify balances
        assertEq(eurd.balanceOf(investor1), 300 * 10**18);
        assertEq(eurd.balanceOf(address(distribution)), 0);

        (uint256 claim1, ) = distribution.distributions(mockProjectToken1, investor1);
        (uint256 claim2, ) = distribution.distributions(mockProjectToken2, investor1);
        assertEq(claim1, 0);
        assertEq(claim2, 0);
    }

    // ==========================================
    // 6. RECLAIM EXPIRED FUNDS TESTS
    // ==========================================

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

        // Warp time by 366 days (greater than 365 days expiry)
        vm.warp(block.timestamp + 366 days);

        // Reclaim by platform
        vm.startPrank(platform);
        
        vm.expectEmit(true, true, true, true);
        emit Distribution.DistributionReclaimed(mockProjectToken1, investor1, 100 * 10**18, block.timestamp);
        vm.expectEmit(true, true, true, true);
        emit Distribution.DistributionReclaimed(mockProjectToken1, investor2, 200 * 10**18, block.timestamp);

        distribution.reclaimExpiredFunds(mockProjectToken1, investors);
        vm.stopPrank();

        // Verify balances
        assertEq(eurd.balanceOf(platform), 300 * 10**18);
        assertEq(eurd.balanceOf(address(distribution)), 0);

        (uint256 claim1, ) = distribution.distributions(mockProjectToken1, investor1);
        (uint256 claim2, ) = distribution.distributions(mockProjectToken1, investor2);
        assertEq(claim1, 0);
        assertEq(claim2, 0);
    }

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

        // Warp time by only 364 days (not yet expired)
        vm.warp(block.timestamp + 364 days);

        // Attempt reclaim by platform, should revert since 364 days < 365 days
        vm.prank(platform);
        vm.expectRevert(Distribution.ErrorNoExpiredFunds.selector);
        distribution.reclaimExpiredFunds(mockProjectToken1, investors);
    }

    function testReclaimExpiredFundsRevertsIfNotPlatform() public {
        address[] memory investors = new address[](1);
        investors[0] = investor1;

        vm.prank(stranger);
        vm.expectRevert(
            abi.encodePacked(
                "AccessControl: account ",
                vm.toString(stranger),
                " is missing role ",
                vm.toString(distribution.PLATFORM())
            )
        );
        distribution.reclaimExpiredFunds(mockProjectToken1, investors);
    }
}
