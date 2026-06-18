// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.17;

import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";
import { ReentrancyGuard } from "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import { Pausable } from "@openzeppelin/contracts/security/Pausable.sol";

// Interface para uso de EURD simulado
import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title Distribution 
 * @notice Gestión de reparto de beneficios para los inversores.
 */
contract Distribution is AccessControl, Pausable, ReentrancyGuard {

    error ErrorLengthArrays();
    error ErrorNothingToWithdraw(address token, address investor); 
    error ErrorNoExpiredFunds();

    bytes32 public constant PLATFORM = keccak256("PLATFORM");
    bytes32 public constant COMPANY = keccak256("COMPANY");

    IERC20 public paymentToken;
    address public platformAddress;
    address public companyAddress;

    struct DistributionData {
        uint256 claim;
        uint256 timestamp;
    }

    mapping(address => mapping(address => DistributionData)) public distributions;

    event DistributionPaused(address indexed token, uint256 timestamp);
    event DistributionUnpaused(address indexed token, uint256 timestamp);
    event DistributionAdded(address indexed token, address[] investors, uint256[] amounts, uint256 timestamp);
    event DistributionWithdrawn(address indexed token, address indexed investor, uint256 amount, uint256 timestamp);
    event DistributionReclaimed(address indexed token, address indexed investor, uint256 amount, uint256 timestamp);

    constructor(address _platformAddress, address _companyAddress, address _paymentToken) {
        paymentToken = IERC20(_paymentToken);

        platformAddress = _platformAddress;
        companyAddress = _companyAddress;

        _grantRole(PLATFORM, _platformAddress);
        _grantRole(COMPANY, _companyAddress);
    }

    // ==================
    // FUNCIONES DE LA PLATAFORMA
    // ==================

    function pauseDistribution() external onlyRole(PLATFORM) {
        _pause();
        emit DistributionPaused(address(this), block.timestamp);
    }

    function unpauseDistribution() external onlyRole(PLATFORM) {
        _unpause();
        emit DistributionUnpaused(address(this), block.timestamp);
    }

    function reclaimExpiredFunds(address token, address[] calldata investors) external onlyRole(PLATFORM) {
        uint256 totalReclaimed = 0;
        for (uint i = 0; i < investors.length; i++) {
            address investor = investors[i];
            uint256 claim = distributions[token][investor].claim;
            uint256 timestamp = distributions[token][investor].timestamp;

            if (claim > 0 && timestamp > 0 && block.timestamp > timestamp + 365 days) {
                distributions[token][investor].claim = 0;
                distributions[token][investor].timestamp = 0;
                totalReclaimed += claim;
                emit DistributionReclaimed(token, investor, claim, block.timestamp);
            }
        }

        if (totalReclaimed == 0) revert ErrorNoExpiredFunds();

        bool success = paymentToken.transfer(platformAddress, totalReclaimed);
        require(success, "Reclaim transfer failed");
    }

    // ==================
    // FUNCIONES DE LA EMPRESA EMISORA
    // ==================
    function addDistribution(address token, address[] calldata _investors, uint256[] calldata amounts) external onlyRole(COMPANY) {
        if(_investors.length != amounts.length) revert ErrorLengthArrays();

        uint256 totalAmount = 0;
        for(uint i = 0; i < _investors.length; i++) {
            address investor = _investors[i];
            distributions[token][investor].timestamp = block.timestamp;
            distributions[token][investor].claim += amounts[i];
            totalAmount += amounts[i];
        }

        bool success = paymentToken.transferFrom(msg.sender, address(this), totalAmount);
        require(success);

        emit DistributionAdded(token, _investors, amounts, block.timestamp);
    }

    // ==================
    // FUNCIONES DE LOS INVERSORES
    // ==================
    function withdrawDistribution(address token) external nonReentrant whenNotPaused {
        uint256 claim = distributions[token][msg.sender].claim;

        if(claim == 0) revert ErrorNothingToWithdraw(token, msg.sender);

        distributions[token][msg.sender].claim = 0;
        distributions[token][msg.sender].timestamp = 0;
 
        bool success = paymentToken.transfer(msg.sender, claim);
        require(success);

        emit DistributionWithdrawn(token, msg.sender, claim, block.timestamp);
    }

    function withdrawMultiple(address[] calldata tokens) external nonReentrant whenNotPaused {
        for (uint i = 0; i < tokens.length; i++) {
            address token = tokens[i];
            uint256 claim = distributions[token][msg.sender].claim;
            if (claim > 0) {
                distributions[token][msg.sender].claim = 0;
                distributions[token][msg.sender].timestamp = 0;

                bool success = paymentToken.transfer(msg.sender, claim);
                require(success);
                
                emit DistributionWithdrawn(token, msg.sender, claim, block.timestamp);
            }
        }
    }

}   
