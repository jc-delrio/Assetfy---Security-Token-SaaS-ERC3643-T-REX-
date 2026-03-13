// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";
import { ERC20Pausable } from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";

/**
 * @title EURDMock
 * @dev Token ERC-20 simulado para testear pagos en la plataforma.
 * Actúa como una Stablecoin (1 EURD = 1 EUR).
 */
contract EURDMock is ERC20, Ownable, ERC20Pausable {

    event EURDMinted(address indexed to, uint256 value);
    event EURDBurned(address indexed from, uint256 value);
    event ContractPaused();
    event ContractUnpaused();

    constructor() ERC20("Euro Digital Mock", "EURD") {}

    function _beforeTokenTransfer(address from, address to, uint256 value) internal override(ERC20, ERC20Pausable) {
        super._beforeTokenTransfer(from, to, value);
    }

    function mint(address to, uint256 value) external onlyOwner whenNotPaused {
        _mint(to, value);
        emit EURDMinted(to, value);
    }

    function burn(uint256 value) external whenNotPaused {
        _burn(msg.sender, value);
        emit EURDBurned(msg.sender, value);
    }

    // ======================================

    function pause() external onlyOwner {
        _pause();
        emit ContractPaused();
    }

    function unpause() external onlyOwner {
        _unpause();
        emit ContractUnpaused();
    }
}