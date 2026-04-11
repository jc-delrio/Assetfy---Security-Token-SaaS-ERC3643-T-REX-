# Foundry
## Contratos para TFM--Assetfy

### Pasos para la inicialización del proyecto:

1. Instalación de dependencias y librerias:
```shell
$ forge install
```

2. Compilación de contratos:
> Se usa --via-ir para optimizar memoria (test fuzzing con muchas variables)
```shell
$ forge build --via-ir
```

3. Comprobación de tests:
> Se usa --via-ir para optimizar memoria (test fuzzing con muchas variables)
```shell
$ forge test --via-ir
```

4. Inicio de Anvil:
> Debe ejecutarse en otro terminal
```shell
$ anvil
```

5. Despliegue de contratos iniciales:
**EURD:**Token de pago usado en al plataforma 
```shell
$ forge script script/deployEURD.s.sol:DeployEURD --rpc-url http://127.0.0.1:8545 --broadcast
```

**TREX Factory:**Token Factory TREX para la creación de security tokens
```shell
$ forge script script/deployTREXFactory.s.sol:DeployTREXFactory --rpc-url http://127.0.0.1:8545 --broadcast
```

6. (OPCIONAL) Casting de transacciones:
```shell
$ cast run <txHash> --rpc-url http://127.0.0.1:8545
```

7. (OPCIONAL) Comprobación de assets:
```shell
$ ./script/check_assets.sh <stoAddress> <tokenAddress>
```