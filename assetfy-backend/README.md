# Backend
## API para TFM--Assetfy

### Pasos para la inicialización del proyecto:

1. Instalación de dependencias y librerias:
```shell
$ npm install
```

2. Preparar .env:
```.env
SUPABASE_URL= ***
SUPABASE_SERVICE_KEY= ***
ENCRYPTION_PASSWORD= SuperSecretaContraseñaDe32CaracteresMinimo!
RPC_URL=http://127.0.0.1:8545
PLATFORM_PK=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

EURD_ADDRESS=0x9A676e781A523b5d0C0e43731313A708CB607508
TREX_FACTORY_ADDRESS=0xB7f8BC63BbcaD18155201308C8f3540b07f84F5e
ZERODEV_PROJECT_ID=0
```

3. Inicio de servicios en local:
```shell
$ node server.js
```