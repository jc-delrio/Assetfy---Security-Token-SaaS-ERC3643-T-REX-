// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.17;

import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";
import { ReentrancyGuard } from "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import { Pausable } from "@openzeppelin/contracts/security/Pausable.sol";

// Usamos las herramientas de OpenZeppelin para gestionar arrays de forma segura y eficiente
import { EnumerableMap } from "@openzeppelin/contracts/utils/structs/EnumerableMap.sol";

// Interface para uso de T-REX
import { IToken } from "@tokeny/erc3643/token/IToken.sol";

// Interface para uso de EURD simulado
import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title Security Token Offering (STO) de Empresa emisora
 * @notice Gestión de valores de una empresa emisora.
 */
contract CompanySTO is AccessControl, Pausable, ReentrancyGuard {
    using EnumerableMap for EnumerableMap.AddressToUintMap;

    IERC20 public paymentToken;
    address public platformAddress;
    address public companyAddress;

    bytes32 public constant PLATFORM = keccak256("PLATFORM");
    bytes32 public constant COMPANY = keccak256("COMPANY");

    enum Status {
        PENDING,    // Pendiente / Verificando
        FINANCING,  // En financiación
        PAUSED,     // En pausa
        COMPLETED,  // Financiacion Completada (Permite otra financiacion)
        CANCELLED,  // Cancelado
        ENDED       // Financiacion Finalizada (No permite otra financiacion)
    }

    // Estructura de parametros del Asset (Asignado por empresa emisora)
    struct Asset {
        uint256 price;          // Precio
        uint256 supply;         // Cantidad a suministrar
        uint256 available;      // Cantidad disponible
        uint256 funds;          // Cantidad de fondos acumulados
        Status status;          // Estado del activo
        uint256 minInvestment;  // Cantidad mínima de inversión
        uint256 maxInvestment;  // Cantidad máxima de inversión
        bool allowRejects;      // El inversor puede rechazar su inversión si el proyecto se pausa
    }

    mapping(address => Asset) public assets;
    mapping(address => EnumerableMap.AddressToUintMap) private _investments;  // Token -> Inversores -> Cantidad

    event STOPaused(address indexed stoAddress, uint256 timestamp);
    event STOUnpaused(address indexed stoAddress, uint256 timestamp);
    event FinancingStarted(address indexed token, uint256 price, uint256 supply, uint256 available, uint256 timestamp);
    event FinancingCompleted(address indexed token, uint256 timestamp);
    event FinancingCancelled(address indexed token, uint256 timestamp);
    event FinancingEnded(address indexed token, uint256 timestamp);
    event FinancingPaused(address indexed token, uint256 timestamp);
    event FinancingUnpaused(address indexed token, uint256 timestamp);
    event ContributionsWithdrawed(address indexed token, address indexed treasury, uint256 value, uint256 timestamp);
    event Invested(address indexed token, address indexed investor, uint256 amount, uint256 value, uint256 timestamp);
    event RefundClaimed(address indexed token, address indexed investor, uint256 value, uint256 timestamp);
    event TokensMinted(address indexed token, address[] indexed investors, uint256[] amounts, uint256 timestamp);
    event PaymentTokensTransfered(address indexed token, address indexed to, uint256 amount, uint256 timestamp);

    error ErrorStatusNotAllowed(Status currentStatus);
    error ErrorInvalidAmount(uint256 amount);
    error ErrorAnyTokenInvested();
    error ErrorNotInvestor(address token, address claimant);
    error ErrorNotEnoughAvailable(uint256 available, uint256 requested);
    error ErrorNotEnoughBalance(uint256 balance, uint256 requested);
    error ErrorNothingToWithdraw(address token, address company);
    error ErrorNothingToRefund(address token, address investor);
    error ErrorMinInvestmentZero();
    error ErrorMaxInvestmentZero();
    error ErrorMinInvestmentGreaterThanMaxInvestment();
    error ErrorMaxInvestmentGreaterThanSupply();
    error ErrorMinInvestmentNotReached(uint256 amount, uint256 minInvestment);
    error ErrorMaxInvestmentExceeded(uint256 amount, uint256 maxInvestment);

    error ErrorNotAllowRejects(address token);
    error ErrorSupplyZero();
    error ErrorPriceZero();

    constructor(address _platformAddress, address _companyAddress, address _paymentToken) {
        paymentToken = IERC20(_paymentToken);

        platformAddress = _platformAddress;
        companyAddress = _companyAddress;

        _grantRole(PLATFORM, _platformAddress);
        _grantRole(COMPANY, _companyAddress);
    }

// ================== //
// FUNCIONES INTERNAS
// ================== //

/**
* @notice Da por completada la financiación y realiza las trasferencias a cada parte
*/ 
function _transferFundsToCompany(uint256 funds) internal {
    (bool success) = paymentToken.transfer(companyAddress, funds);
    require(success);
}

function _mintTokensToInvestors(address token, uint256 rest) internal {
    // ! RIESGO DE LIMITE DE GAS
    // TODO: Debe mintear el Backend en paquetes (Max. 250 inversores)

    uint256 length = _investments[token].length();
    
    address[] memory investorsList = new address[](length);
    uint256[] memory amountsList = new uint256[](length);
    
    for (uint256 i = 0; i < length; i++) {
        (address investor, uint256 amount) = _investments[token].at(i);
        investorsList[i] = investor;
        amountsList[i] = amount;
    }
    IToken(token).batchMint(investorsList, amountsList);

    // TODO: Mintear restante a empresa ¿LEGALMENTE ES NECESARIO? ...
    if (rest > 0) IToken(token).mint(companyAddress, rest);
}

// ================== //
// FUNCIONES DE LA PLATAFORMA
// ================== //

    function pauseSto() external onlyRole(PLATFORM) {
        _pause();

        emit STOPaused(address(this), block.timestamp);
    }

    function unpauseSto() external onlyRole(PLATFORM) {
        _unpause();

        emit STOUnpaused(address(this), block.timestamp);
    }

    /**
    @notice Cambia la dirección de la plataforma
    @param _platformAddress Dirección de la plataforma
        @dev Solo la plataforma puede cambiar su dirección
    */
    function setPlatformAddress(address _platformAddress) external onlyRole(PLATFORM) {
        _revokeRole(PLATFORM, platformAddress);
        platformAddress = _platformAddress;
        _grantRole(PLATFORM, _platformAddress);
    }

    /**
    @notice Cambia la dirección del token de pago
    @param _paymentToken Dirección del token de pago
        @dev Solo la plataforma puede cambiar el token de pago
    */
    function setPaymentToken(address _paymentToken) external onlyRole(PLATFORM) {
        paymentToken = IERC20(_paymentToken);
    }

// ================== //
// FUNCIONES DE EMPRESA EMISORA
// ================== //

    /**
    @notice Comienza la financiación de activos en la plataforma
    @param token Dirección del token T-REX
    @param price Precio del activo
    @param supply Cantidad de activos a suministrar
    @param allowRejects Indica si se permite el rechazo en caso de pausa
        @dev Solo la empresa emisora puede iniciar la financiación
        @dev El activo debe estar en estado PENDING o COMPLETED
    */
    function startFinancing(address token, uint256 price, uint256 supply, uint256 minInvestment, uint256 maxInvestment, bool allowRejects) external onlyRole(COMPANY) whenNotPaused {
        if (supply == 0) revert ErrorSupplyZero();
        if (price == 0) revert ErrorPriceZero();
        if (minInvestment == 0) revert ErrorMinInvestmentZero();
        if (maxInvestment == 0) revert ErrorMaxInvestmentZero();
        if (minInvestment > maxInvestment) revert ErrorMinInvestmentGreaterThanMaxInvestment();
        if (maxInvestment > supply) revert ErrorMaxInvestmentGreaterThanSupply();
        
        Asset storage asset = assets[token];

        // Status Permitido: PENDING & COMPLETED
        if(Status.PENDING != asset.status && Status.COMPLETED != asset.status) revert ErrorStatusNotAllowed(asset.status);

        asset.price = price;
        asset.supply += supply; // Se suma para acumular el total si hay varias fases
        asset.available = supply;
        asset.status = Status.FINANCING;
        asset.minInvestment = minInvestment;
        asset.maxInvestment = maxInvestment;
        asset.allowRejects = allowRejects;

        emit FinancingStarted(token, price, supply, supply, block.timestamp);
        // TODO: El contrato debe AÑADIRSE como agente para el token T-REX
    }

    /**
    @notice Da por completada la financiación. El proyecto puede comenzar
    @param token Dirección del token T-REX
        @dev Solo la empresa emisora puede dar por completada la financiación
        @dev El activo debe estar en estado FINANCING o PAUSED
        @dev Si no se han invertido tokens, no se puede completar la financiación
    */
    function completeFinancing(address token) external onlyRole(COMPANY) whenNotPaused { 
        Asset storage asset = assets[token];
        if (asset.supply == asset.available) revert ErrorAnyTokenInvested();
        if(Status.FINANCING != asset.status) revert ErrorStatusNotAllowed(asset.status); // Status Permitido: FINANCING

        asset.status = Status.COMPLETED;
        uint256 totalFunds = asset.funds;
        asset.funds = 0;
        uint256 rest = asset.available;
        asset.available = 0;

        _transferFundsToCompany(totalFunds);
        _mintTokensToInvestors(token, rest);

        emit FinancingCompleted(token, block.timestamp);
        // TODO: El contrato debe ELIMINARSE como agente para el token T-REX
    }

    /**
    @notice Da por cancelada la financiación. Se anula el proyecto
    @param token Dirección del token T-REX
        @dev Solo la empresa emisora puede dar por cancelar la financiación
        @dev El activo debe estar en estado FINANCING o PAUSED
    */
    function cancelFinancing(address token) external onlyRole(COMPANY) whenNotPaused {
        Asset storage asset = assets[token];
        if(Status.FINANCING != asset.status) revert ErrorStatusNotAllowed(asset.status); // Status Permitido: FINANCING

        asset.available = 0;
        asset.funds = 0;
        asset.status = Status.CANCELLED;

        // ! RIESGO DE LIMITE DE GAS
        // TODO: Debe transferir el Backend en paquetes (Max. 250 inversores)
        uint256 length = _investments[token].length();

        for (uint256 i = 0; i < length; i++) {
            (address investor, uint256 amount) = _investments[token].at(i);
            _investments[token].remove(investor);

            (bool success) = paymentToken.transfer(investor, amount * asset.price);
            require(success);
        }

        emit FinancingCancelled(token, block.timestamp);
        // TODO El contrato debe ELIMINARSE como agente para el token T-REX
    }

    function endFinancing(address token) external onlyRole(COMPANY) whenNotPaused {
        Asset storage asset = assets[token];
        if(Status.COMPLETED != asset.status) revert ErrorStatusNotAllowed(asset.status); // Status Permitido: COMPLETED

        asset.status = Status.ENDED;

        emit FinancingEnded(token, block.timestamp);
        // TODO: El contrato debe ELIMINARSE como agente para el token T-REX
    }

    /**
    @notice Pausa la financiación
    @param token Dirección del token T-REX
        @dev Solo la empresa emisora puede pausar la financiación
        @dev El activo debe estar en estado FINANCING
    */
    function pauseFinancing(address token) external onlyRole(COMPANY) {
        Asset storage asset = assets[token];
        if(Status.FINANCING != asset.status) revert ErrorStatusNotAllowed(asset.status); // Status Permitido: FINANCING

        asset.status = Status.PAUSED;

        emit FinancingPaused(token, block.timestamp);
    }

    /**
    @notice Reanuda la financiación
    @param token Dirección del token T-REX
        @dev Solo la empresa emisora puede reanudar la financiación
        @dev El activo debe estar en estado PAUSED
    */
    function unpauseFinancing(address token) external onlyRole(COMPANY) {
        Asset storage asset = assets[token];
        if(Status.PAUSED != asset.status) revert ErrorStatusNotAllowed(asset.status); // Status Permitido: PAUSED

        asset.status = Status.FINANCING;

        emit FinancingUnpaused(token, block.timestamp);
    }

    /**
    @notice Cambia la dirección de la empresa emisora
    @param _companyAddress Dirección de la empresa emisora
        @dev Solo la empresa emisora puede cambiar su dirección
    */
    function setCompanyAddress(address _companyAddress) external onlyRole(COMPANY) whenNotPaused {
        _revokeRole(COMPANY, companyAddress);
        companyAddress = _companyAddress;
        _grantRole(COMPANY, _companyAddress);
    }

// ================== //
// FUNCIONES DE INVERSOR
// ================== //
    /**
    @notice Compra activos en la plataforma
    @param token Dirección del token T-REX
    @param amount Cantidad de tokens a comprar
        @dev El activo debe estar en estado FINANCING
        @dev La cantidad disponible debe ser mayor a la solicitada
        @dev El inversor debe tener fondos suficientes para comprar los activos
    */
    function invest(address token, uint256 amount) external nonReentrant whenNotPaused {
        if (amount == 0) revert ErrorInvalidAmount(amount); // Revertir si la cantidad es 0

        Asset storage asset = assets[token];
        if(Status.FINANCING != asset.status) revert ErrorStatusNotAllowed(asset.status); // Status Permitido: FINANCING
        if (asset.available < amount) revert ErrorNotEnoughAvailable(asset.available, amount); // Revertir si la cantidad disponible es menor a la solicitada
        
        if (amount < asset.minInvestment) revert ErrorMinInvestmentNotReached(amount, asset.minInvestment); // Revertir si la cantidad es menor a la mínima
        if (amount > asset.maxInvestment) revert ErrorMaxInvestmentExceeded(amount, asset.maxInvestment); // Revertir si la cantidad es mayor a la máxima
        
        uint256 totalPrice = asset.price * amount;
        if (paymentToken.balanceOf(msg.sender) < totalPrice) revert ErrorNotEnoughBalance(paymentToken.balanceOf(msg.sender), totalPrice); // Revertir si el inversor no tiene fondos suficientes

        asset.available -= amount; // Restar la cantidad disponible
        asset.funds += totalPrice; // Sumar fondos acumulados

        (, uint256 currentAmount) = _investments[token].tryGet(msg.sender); // Obtener la cantidad actual del inversor
        uint256 newAmount = currentAmount + amount; // Calcular la nueva inversión
        _investments[token].set(msg.sender, newAmount); // Actualizar la inversión del inversor

        // Transferencia de EURD: SCA de inversor debe aprobar totalPrice a CompanySTO (Desde Frontend)
        (bool success) = paymentToken.transferFrom(msg.sender, address(this), totalPrice);
        require(success);

        emit Invested(token, msg.sender, amount, totalPrice, block.timestamp);

        if (asset.available == 0) { // Si no hay activos disponibles (Todos vendidos)
            asset.status = Status.COMPLETED;
            uint256 totalFunds = asset.funds;
            asset.funds = 0;

            _transferFundsToCompany(totalFunds);
            _mintTokensToInvestors(token, 0);

            emit FinancingCompleted(token, block.timestamp);
        }
    }  

    /**
    @notice Rechaza la inversión
    @param token Dirección del token T-REX
        @dev El activo debe estar en estado PAUSED
        @dev Solo se puede rechazar si se permite rechazar
    */
    function rejectInvestment(address token) external nonReentrant() whenNotPaused {
        if (!isInvestor(token, msg.sender)) revert ErrorNotInvestor(token, msg.sender);

        Asset storage asset = assets[token];
        if (!asset.allowRejects) revert ErrorNotAllowRejects(token);
        if(Status.PAUSED != asset.status) revert ErrorStatusNotAllowed(asset.status); // Status Permitido: PAUSED

        uint256 amount = _investments[token].get(msg.sender);
        uint256 toRefund = amount * asset.price; 
        asset.available += amount;
        asset.funds -= toRefund;
        _investments[token].remove(msg.sender);

        (bool success) = paymentToken.transfer(msg.sender, toRefund);
        require(success);

        emit RefundClaimed(token, msg.sender, toRefund, block.timestamp);
    }


// ================== //
// FUNCIONES DE LECTURA
// ================== //
    /**
     * @notice Comprueba si un inversor está en la lista
     */
    function isInvestor(address token, address investor) public view returns (bool) {
        return _investments[token].contains(investor);
    }

    /**
     * @notice Obtiene el aporte de un inversor
     * @dev Solo otros inversores pueden acceder a esta información
     */
    function getInvestment(address token) external view returns (uint256) {
        if(!isInvestor(token, msg.sender)) revert ErrorNotInvestor(token, msg.sender);
        return _investments[token].get(msg.sender);
    }
}