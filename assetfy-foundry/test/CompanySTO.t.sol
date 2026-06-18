// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import { Test } from "forge-std/Test.sol";
import { CompanySTO } from "../src/CompanySTO.sol";
import { EURDMock } from "../src/EURDMock.sol";

// ==========================================
// MOCK DEL T-REX
// Se crea un mock del security token para simular su comportamiento y probar el STO
// ==========================================
contract MockTREX {
    mapping(address => uint256) public balanceOf;
    
    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function batchMint(address[] calldata investors, uint256[] calldata amounts) external {
        for(uint i = 0; i < investors.length; i++) {
            balanceOf[investors[i]] += amounts[i];
        }
    }
}

contract CompanyStoTest is Test {
    CompanySTO public stoC1;
    EURDMock public eurd;
    MockTREX public c1token1;
    MockTREX public c1token2;

    // Definición de actores
    address public platform = vm.addr(1);
    address public company1 = vm.addr(2);
    address public investor1 = vm.addr(3);
    address public investor2 = vm.addr(4);

    function setUp() public {
        eurd = new EURDMock();
        c1token1 = new MockTREX();
        c1token2 = new MockTREX();
        stoC1 = new CompanySTO(platform, company1, address(eurd));

        // Repartimos EURD a cada inversor
        eurd.mint(investor1, type(uint128).max);
        eurd.mint(investor2, type(uint128).max);
    }

    // ==========================================
    // 1. TEST UNITARIOS
    // ==========================================

    // Test de la función startFinancing -> Se verifica que la empresa pueda iniciar una financiación
    function testStartFinancing() public {

        //---------------- Comprobaciones iniciales ----------------
        (uint256 price, uint256 supply, uint256 available, uint256 funds, CompanySTO.Status status, uint256 minInvestment, uint256 maxInvestment, bool allowRejects) = stoC1.assets(address(c1token1));

        assertEq(price, 0);
        assertEq(supply, 0);
        assertEq(available, 0);
        assertEq(funds, 0);
        assertEq(uint(status), uint(CompanySTO.Status.PENDING));
        assertEq(minInvestment, 0);
        assertEq(maxInvestment, 0);
        assertEq(allowRejects, false);
        //---------------------------------------------------------

        vm.startPrank(company1);

        // Si el precio es 0, debería revertir con error personalizado ErrorPriceZero:
        vm.expectRevert(abi.encodeWithSelector(CompanySTO.ErrorPriceZero.selector));
        stoC1.startFinancing(address(c1token1), 0, 50, 1, 50, true);

        // Si la cantidad a suministrar es 0, debería revertir con error personalizado ErrorSupplyZero:
        vm.expectRevert(abi.encodeWithSelector(CompanySTO.ErrorSupplyZero.selector));
        stoC1.startFinancing(address(c1token1), 1000, 0, 1, 50, true);

        stoC1.startFinancing(address(c1token1), 1000, 50, 1, 50, true);

        //---------------- Comprobaciones finales ----------------
        (price, supply, available, funds, status, minInvestment, maxInvestment, allowRejects) = stoC1.assets(address(c1token1));

        assertEq(price, 1000);
        assertEq(supply, 50);
        assertEq(available, 50);
        assertEq(funds, 0);
        assertEq(uint(status), uint(CompanySTO.Status.FINANCING));
        assertEq(minInvestment, 1);
        assertEq(maxInvestment, 50);
        assertEq(allowRejects, true);
        //---------------------------------------------------------

        vm.stopPrank();
    }

    // Test de la función invest -> Se verifica que el inversor pueda invertir en la financiación
    function testInvest() public {
        vm.startPrank(company1);
        stoC1.startFinancing(address(c1token1), 1000, 50,1,50, true);
        vm.stopPrank();

        vm.startPrank(investor1);

        //balance inicial:
        uint256 initialBalance = eurd.balanceOf(address(investor1));

        eurd.approve(address(stoC1), 1000);
        vm.expectRevert(abi.encodeWithSelector(CompanySTO.ErrorInvalidAmount.selector, 0));
        stoC1.invest(address(c1token1), 0);

        eurd.approve(address(stoC1), 1000);
        stoC1.invest(address(c1token1), 1);

        //---------------- Comprobaciones ASSET ----------------
        (uint256 price, uint256 supply, uint256 available, uint256 funds, CompanySTO.Status status,,, bool allowRejects) = stoC1.assets(address(c1token1));
        assertEq(uint(status), uint(CompanySTO.Status.FINANCING));
        assertEq(price, 1000);
        assertEq(supply, 50);
        assertEq(available, 49);
        assertEq(funds, 1000);
        assertEq(allowRejects, true);
        //---------------------------------------------------------

        //---------------- Comprobaciones INVESTMENT ----------------
        (bool isInvestor) = stoC1.isInvestor(address(c1token1), investor1);
        assertEq(isInvestor, true);

        uint256 currentBalance = eurd.balanceOf(address(investor1));
        assertEq(currentBalance, initialBalance - 1000);

        assertEq(eurd.balanceOf(address(stoC1)), 1000);
        //---------------------------------------------------------

        vm.stopPrank();
    }

    // Test de la función cancelFinancing -> Se verifica que la empresa pueda cancelar la financiación
    function testCancelFinancing() public {
        vm.startPrank(company1);
        stoC1.startFinancing(address(c1token1), 1000, 50, 1, 50, true);
        vm.stopPrank();

        vm.startPrank(investor1);
        uint256 initialBalance = eurd.balanceOf(address(investor1));
        eurd.approve(address(stoC1), 1000);
        stoC1.invest(address(c1token1), 1);
        vm.stopPrank();

        vm.startPrank(company1);
        stoC1.cancelFinancing(address(c1token1));
        vm.stopPrank();

        //---------------- Comprobaciones ASSET ----------------
        (uint256 price, uint256 supply, uint256 available, uint256 funds, CompanySTO.Status status,,, bool allowRejects) = stoC1.assets(address(c1token1));
        assertEq(uint(status), uint(CompanySTO.Status.CANCELLED));
        assertEq(price, 1000);
        assertEq(supply, 50);
        assertEq(available, 0);
        assertEq(funds, 0);
        assertEq(allowRejects, true);
        //-------------------------------------------------------

        //-------------- Comprobaciones INVESTMENT --------------
        (bool isInvestor) = stoC1.isInvestor(address(c1token1), address(investor1));
        assertEq(isInvestor, false);

        uint256 currentBalance = eurd.balanceOf(address(investor1));
        assertEq(currentBalance, initialBalance);

        assertEq(eurd.balanceOf(address(stoC1)), 0);
        //-------------------------------------------------------
    }

    // Test de la función completeFinancing -> Se verifica que la empresa pueda completar una financiación INCOPMPLETA (autofinanciación parcial)
    function testCompleteFinancing() public {
        vm.startPrank(company1);
        stoC1.startFinancing(address(c1token1), 1000, 50, 1, 50, true);
        vm.stopPrank();

        vm.startPrank(investor1);
        uint256 initialBalance = eurd.balanceOf(address(investor1));
        eurd.approve(address(stoC1), 1000);
        stoC1.invest(address(c1token1), 1);
        vm.stopPrank();

        vm.startPrank(company1);
        stoC1.completeFinancing(address(c1token1));
        vm.stopPrank();

        //---------------- Comprobaciones ASSET ----------------
        (uint256 price, uint256 supply, uint256 available, uint256 funds, CompanySTO.Status status,,, bool allowRejects) = stoC1.assets(address(c1token1));
        assertEq(uint(status), uint(CompanySTO.Status.COMPLETED));
        assertEq(price, 1000);
        assertEq(supply, 50);
        assertEq(available, 0);
        assertEq(funds, 0);
        assertEq(allowRejects, true);
        //-------------------------------------------------------

        //-------------- Comprobaciones INVESTMENT --------------
        (bool isInvestor) = stoC1.isInvestor(address(c1token1), address(investor1));
        assertEq(isInvestor, true);

        uint256 currentBalance = eurd.balanceOf(address(investor1));
        assertEq(currentBalance, initialBalance - 1000);

        assertEq(c1token1.balanceOf(address(investor1)), 1);
        assertEq(eurd.balanceOf(address(company1)), 1000);

        assertEq(eurd.balanceOf(address(stoC1)), 0);
        //-------------------------------------------------------
    }

    // Test de la función completeFinancing -> Se verifica que la empresa pueda completar una financiación COMPLETA
    function testFullCompleteFinancing() public {
        vm.startPrank(company1);
        stoC1.startFinancing(address(c1token1), 1000, 10, 1, 10, true);
        vm.stopPrank();

        vm.startPrank(investor1);
        uint256 initialBalance = eurd.balanceOf(address(investor1));
        eurd.approve(address(stoC1), 10000);
        stoC1.invest(address(c1token1), 10);
        vm.stopPrank();

        //---------------- Comprobaciones ASSET ----------------
        (uint256 price, uint256 supply, uint256 available, uint256 funds, CompanySTO.Status status,,, bool allowRejects) = stoC1.assets(address(c1token1));
        assertEq(uint(status), uint(CompanySTO.Status.COMPLETED));
        assertEq(price, 1000);
        assertEq(supply, 10);
        assertEq(available, 0);
        assertEq(funds, 0);
        assertEq(allowRejects, true);
        //-------------------------------------------------------

        //-------------- Comprobaciones INVESTMENT --------------
        (bool isInvestor) = stoC1.isInvestor(address(c1token1), address(investor1));
        assertEq(isInvestor, true);

        uint256 currentBalance = eurd.balanceOf(address(investor1));
        assertEq(currentBalance, initialBalance - 10000);

        assertEq(c1token1.balanceOf(address(investor1)), 10);
        assertEq(eurd.balanceOf(address(company1)), 10000);

        assertEq(eurd.balanceOf(address(stoC1)), 0);
        //-------------------------------------------------------
    }

    // Test de la función pauseFinancing -> Se verifica que la empresa pueda pausar la financiación
    function testPauseFinancing() public {
        vm.startPrank(company1);

        // Pausar un token en estado (PENDING), debe revertir
        vm.expectRevert(abi.encodeWithSelector(
            CompanySTO.ErrorStatusNotAllowed.selector,
            CompanySTO.Status.PENDING
        ));
        stoC1.pauseFinancing(address(c1token1));

        stoC1.startFinancing(address(c1token1), 1000, 50, 1, 50, true);
        //---------------- Comprobaciones FINANCING ----------------
        (,,,,CompanySTO.Status status,,,) = stoC1.assets(address(c1token1));

        assertEq(uint(status), uint(CompanySTO.Status.FINANCING));
        //---------------------------------------------------------

        stoC1.pauseFinancing(address(c1token1));
    
        //---------------- Comprobaciones PAUSED ----------------
        (,,,,status,,,) = stoC1.assets(address(c1token1));

        assertEq(uint(status), uint(CompanySTO.Status.PAUSED));
        //---------------------------------------------------------

        vm.stopPrank();
    }

    // Test de la función unpauseFinancing -> Se verifica que la empresa pueda despausar una financiación pausada
    function testUnpauseFinancing() public {
        vm.startPrank(company1);

        stoC1.startFinancing(address(c1token1), 1000, 50, 1, 50, true);
        stoC1.pauseFinancing(address(c1token1));
        //---------------- Comprobaciones PAUSED ----------------
        (,,,,CompanySTO.Status status,,,) = stoC1.assets(address(c1token1));
        assertEq(uint(status), uint(CompanySTO.Status.PAUSED));
        //---------------------------------------------------------

        stoC1.unpauseFinancing(address(c1token1));
        //---------------- Comprobaciones FINANCING ----------------
        (,,,,status,,,) = stoC1.assets(address(c1token1));
        assertEq(uint(status), uint(CompanySTO.Status.FINANCING));
        //---------------------------------------------------------

        vm.stopPrank();
    }

    // Test de la función rejectInvestment -> Se verifica que la empresa pueda rechazar una inversión de una financiación pausada
    function testRejectInvestment() public {
        vm.startPrank(company1);
        stoC1.startFinancing(address(c1token1), 1000, 50, 1, 50, true);
        vm.stopPrank();

        vm.startPrank(investor1);
        uint256 initialBalance = eurd.balanceOf(address(investor1));
        eurd.approve(address(stoC1), 1000);
        stoC1.invest(address(c1token1), 1);
        vm.stopPrank();

        vm.startPrank(company1);
        stoC1.pauseFinancing(address(c1token1));
        vm.stopPrank();

        vm.startPrank(investor1);
        stoC1.rejectInvestment(address(c1token1));
        vm.stopPrank();

        //---------------- Comprobaciones ASSET ----------------
        (uint256 price, uint256 supply, uint256 available, uint256 funds, CompanySTO.Status status,,, bool allowRejects) = stoC1.assets(address(c1token1));
        assertEq(uint(status), uint(CompanySTO.Status.PAUSED));
        assertEq(price, 1000);
        assertEq(supply, 50);
        assertEq(available, 50);
        assertEq(funds, 0);
        assertEq(allowRejects, true);
        //-------------------------------------------------------

        //-------------- Comprobaciones INVESTMENT --------------
        (bool isInvestor) = stoC1.isInvestor(address(c1token1), address(investor1));
        assertEq(isInvestor, false);

        uint256 currentBalance = eurd.balanceOf(address(investor1));
        assertEq(currentBalance, initialBalance);

        assertEq(eurd.balanceOf(address(stoC1)), 0);
        //-------------------------------------------------------
    }

    // Test de la función invest_RejectsDisabled -> Se verifica que no se pueda rechazar una inversión si está deshabilitada
    function testInvestRejectsDisabled() public {
        vm.startPrank(company1);
        stoC1.startFinancing(address(c1token1), 1000, 50, 1, 50, false); // false = No permite rechazos
        vm.stopPrank();

        vm.startPrank(investor1);
        eurd.approve(address(stoC1), 1000);
        stoC1.invest(address(c1token1), 1);

        // Intentamos rechazar, pero está deshabilitada
        vm.expectRevert(abi.encodeWithSelector(CompanySTO.ErrorNotAllowRejects.selector, address(c1token1)));
        stoC1.rejectInvestment(address(c1token1));
        vm.stopPrank();
    }

    // ==========================================
    // 2. TEST FUNCIONALES
    // ==========================================

    // Test de la función financiación - completar fase - iniciar nueva financiación -> Se verifica que la empresa pueda financiar un activo, completar la financiación y volver a iniciar una nueva financiación
    function testFinancingCompletedAndStartAgain() public {
        vm.startPrank(company1);
        stoC1.startFinancing(address(c1token1), 1000, 50, 1, 50, true);
        vm.stopPrank();

        vm.startPrank(investor1);
        uint256 initialBalance = eurd.balanceOf(investor1);
        eurd.approve(address(stoC1), 1000);
        stoC1.invest(address(c1token1), 1);
        vm.stopPrank();

        vm.startPrank(company1);
        stoC1.completeFinancing(address(c1token1));
        vm.stopPrank();

        vm.startPrank(company1);
        stoC1.startFinancing(address(c1token1), 1200, 50, 1, 50, false);
        vm.stopPrank();

        //---------------- Comprobaciones FINANCING ----------------
        (,,,,CompanySTO.Status status,,,) = stoC1.assets(address(c1token1));
        assertEq(uint(status), uint(CompanySTO.Status.FINANCING));
        //---------------------------------------------------------

        // Comprobaciones INVESTMENT
        (uint256 price, uint256 supply, uint256 available, uint256 funds,,,,bool allowRejects) = stoC1.assets(address(c1token1));
        assertEq(price, 1200, "Precio incorrecto");
        assertEq(supply, 100, "Supply incorrecto");
        assertEq(available, 50, "Available incorrecto");
        assertEq(funds, 0, "Funds incorrecto");
        assertEq(allowRejects, false, "AllowRejects incorrecto");

        (bool isInvestor) = stoC1.isInvestor(address(c1token1), address(investor1));
        assertEq(isInvestor, true, "Investor incorrecto");

        uint256 currentBalance = eurd.balanceOf(address(investor1));
        assertEq(currentBalance, initialBalance - 1000, "Balance de investor incorrecto");

        assertEq(c1token1.balanceOf(address(investor1)), 1, "Token de investor incorrecto");
        assertEq(eurd.balanceOf(address(company1)), 1000, "Token de empresa incorrecto");

        assertEq(eurd.balanceOf(address(stoC1)), 0, "Token de STO incorrecto");
        //-------------------------------------------------------
    }

    // ==========================================
    // 3. TEST DE FUZZING UNITARIOS
    // ==========================================

    // Test de la función startFinancing -> Se verifica que la empresa pueda iniciar una financiación
    function testFuzzStartFinancing(uint256 price, uint256 supply) public {
        price = bound(price, 1, type(uint128).max);
        supply = bound(supply, 1, type(uint128).max);

        vm.startPrank(company1);
        stoC1.startFinancing(address(c1token1), price, supply, 1, supply, true);
        vm.stopPrank();

        (
            uint256 savedPrice, 
            uint256 savedSupply, 
            uint256 available, 
            uint256 funds, 
            CompanySTO.Status status,,,
        ) = stoC1.assets(address(c1token1));
        
        assertEq(savedPrice, price, "Fallo en el guardado de precio");
        assertEq(savedSupply, supply, "Fallo en el guardado de supply");
        assertEq(available, supply, "Fallo en el calculo del available");
        assertEq(funds, 0, "Fondos iniciales no son 0");
        assertEq(uint(status), uint(CompanySTO.Status.FINANCING), "Estado incorrecto");
    }

    // Test de la función invest -> Se verifica que el inversor pueda invertir en una financiación
    function testFuzzInvest(uint256 amountToBuy) public {
        uint256 price = 100 * 10**18; // 100 EURD
        uint256 totalTokens = 250;
        
        vm.startPrank(company1);
        stoC1.startFinancing(address(c1token1), price, totalTokens, 1, totalTokens, true);
        vm.stopPrank();

        amountToBuy = bound(amountToBuy, 1, totalTokens - 1); 

        uint256 totalCost = amountToBuy * price;

        uint256 initialEurdBalance = eurd.balanceOf(investor1);

        vm.startPrank(investor1);
        eurd.approve(address(stoC1), totalCost);
        stoC1.invest(address(c1token1), amountToBuy);
        vm.stopPrank();

        // Comprobaciones matemáticas y de estado
        (,, uint256 available, uint256 funds,,,,) = stoC1.assets(address(c1token1));

        assertEq(available, totalTokens - amountToBuy, "El available no se resto bien");
        assertEq(funds, totalCost, "Los fondos no cuadran con el total gastado");
        
        // Comprobaciones en los ERC20
        assertEq(eurd.balanceOf(address(stoC1)), totalCost, "El STO no recibio el EURD");
        assertEq(eurd.balanceOf(investor1), initialEurdBalance - totalCost, "No se desconto al inversor");
        
        // Comprobación de que el inversor está listado
        (bool isInvestor) = stoC1.isInvestor(address(c1token1), investor1);
        assertEq(isInvestor, true, "El inversor no se registro correctamente");
    }

    // ==========================================
    // TEST DE FUZZING FUNCIONALES
    // ==========================================
    
    // Test fuzzing ciclo completo multi-asset -> Simulación de ciclo completo con 2 activos y 2 inversores
    function testFuzzFullLifecycleMultiAsset(
        uint256 amount1A,
        uint256 amount2A,
        uint256 amount2B,
        uint256 amount1B,
        uint256 amount1AReinvest
    ) public {
        // Acotamos los números aleatorios de 1 a 50
        amount1A = bound(amount1A, 1, 50);
        amount2A = bound(amount2A, 1, 50);
        amount2B = bound(amount2B, 1, 50);
        amount1B = bound(amount1B, 1, 50);
        amount1AReinvest = bound(amount1AReinvest, 1, 50);

        // Variables de entorno
        uint256 priceA = 1000;
        uint256 priceB = 2000;
        uint256 supplyA = 500;
        uint256 supplyB = 500;

        // =========================================================
        // ACCIÓN 1: Empezar dos financiaciones
        // =========================================================
        vm.startPrank(company1);
        stoC1.startFinancing(address(c1token1), priceA, supplyA, 1, supplyA, true);
        stoC1.startFinancing(address(c1token2), priceB, supplyB, 1, supplyB, true);
        vm.stopPrank();

        // =========================================================
        // ACCIÓN 2 y 3: Inversor 1 invierte en A. Inversor 2 invierte en A y B
        // =========================================================
        uint256 cost1A = amount1A * priceA;
        vm.startPrank(investor1);
        eurd.approve(address(stoC1), cost1A);
        stoC1.invest(address(c1token1), amount1A);
        vm.stopPrank();

        uint256 cost2A = amount2A * priceA;
        uint256 cost2B = amount2B * priceB;
        vm.startPrank(investor2);
        eurd.approve(address(stoC1), cost2A + cost2B);
        stoC1.invest(address(c1token1), amount2A);
        stoC1.invest(address(c1token2), amount2B);
        vm.stopPrank();

        // --- COMPROBACIÓN 1 ---
        uint256 avA; uint256 fundsA; CompanySTO.Status statA;
        uint256 avB; uint256 fundsB; CompanySTO.Status statB;
        
        (,, avA, fundsA, statA,,,) = stoC1.assets(address(c1token1));
        (,, avB, fundsB, statB,,,) = stoC1.assets(address(c1token2));
        
        assertEq(uint(statA), uint(CompanySTO.Status.FINANCING), "A no esta en FINANCING");
        assertEq(uint(statB), uint(CompanySTO.Status.FINANCING), "B no esta en FINANCING");
        assertEq(avA, supplyA - amount1A - amount2A, "Available de A incorrecto");
        assertEq(fundsA, cost1A + cost2A, "Fondos de A incorrectos");
        assertEq(avB, supplyB - amount2B, "Available de B incorrecto");
        assertEq(fundsB, cost2B, "Fondos de B incorrectos");

        // =========================================================
        // ACCIÓN 4 y 5: Empresa pausa A. Inversor 1 rechaza A.
        // =========================================================
        vm.prank(company1);
        stoC1.pauseFinancing(address(c1token1));

        vm.prank(investor1);
        stoC1.rejectInvestment(address(c1token1)); // El Inversor 1 recupera su dinero

        // --- COMPROBACIÓN 2 ---
        (,, avA, fundsA, statA,,,) = stoC1.assets(address(c1token1));
        assertEq(uint(statA), uint(CompanySTO.Status.PAUSED), "A no se pauso");
        assertEq(avA, supplyA - amount2A, "Available de A no recupero los tokens del Inversor 1");
        assertEq(fundsA, cost2A, "Fondos de A no restaron la devolucion del Inversor 1");
        assertFalse(stoC1.isInvestor(address(c1token1), investor1), "Inversor 1 sigue registrado en A");

        // =========================================================
        // ACCIÓN 6: Inversor 1 invierte en B
        // =========================================================
        uint256 cost1B = amount1B * priceB;
        vm.startPrank(investor1);
        eurd.approve(address(stoC1), cost1B);
        stoC1.invest(address(c1token2), amount1B);
        vm.stopPrank();

        // --- COMPROBACIÓN 3 ---
        (,, avB, fundsB, statB,,,) = stoC1.assets(address(c1token2));
        assertEq(avB, supplyB - amount2B - amount1B, "Available de B no resto al Inversor 1");
        assertEq(fundsB, cost2B + cost1B, "Fondos de B no sumaron lo del Inversor 1");

        // =========================================================
        // ACCIÓN 7 y 8: Empresa reanuda A y completa B
        // =========================================================
        vm.startPrank(company1);
        stoC1.unpauseFinancing(address(c1token1));
        stoC1.completeFinancing(address(c1token2));
        vm.stopPrank();

        // --- COMPROBACIÓN 4 ---
        (,, avA, fundsA, statA,,,) = stoC1.assets(address(c1token1));
        (,, avB, fundsB, statB,,,) = stoC1.assets(address(c1token2));
        assertEq(uint(statA), uint(CompanySTO.Status.FINANCING), "A no se reanudo");
        assertEq(uint(statB), uint(CompanySTO.Status.COMPLETED), "B no se completo");
        assertEq(fundsB, 0, "Los fondos de B no se vaciaron tras completar");
        assertEq(eurd.balanceOf(company1), cost2B + cost1B, "Empresa no cobro B");

        // =========================================================
        // ACCIÓN 9: Inversor 1 vuelve a invertir en A
        // =========================================================
        uint256 cost1AReinvest = amount1AReinvest * priceA;
        vm.startPrank(investor1);
        eurd.approve(address(stoC1), cost1AReinvest);
        stoC1.invest(address(c1token1), amount1AReinvest);
        vm.stopPrank();

        // --- COMPROBACIÓN 5 ---
        (,, avA, fundsA, statA,,,) = stoC1.assets(address(c1token1));
        assertEq(avA, supplyA - amount2A - amount1AReinvest, "Available de A no bajo tras reinversion");
        assertEq(fundsA, cost2A + cost1AReinvest, "Fondos de A no subieron tras reinversion");

        // =========================================================
        // ACCIÓN 10: Empresa completa A
        // =========================================================
        vm.prank(company1);
        stoC1.completeFinancing(address(c1token1));

        // --- COMPROBACIÓN 6 (FINAL) ---
        (,, avA, fundsA, statA,,,) = stoC1.assets(address(c1token1));
        assertEq(uint(statA), uint(CompanySTO.Status.COMPLETED), "A no finalizo");
        assertEq(fundsA, 0, "Los fondos de A no se enviaron al finalizar");
        assertEq(eurd.balanceOf(company1), cost2B + cost1B + cost2A + cost1AReinvest, "Empresa no tiene el total de A + B");
    }
}