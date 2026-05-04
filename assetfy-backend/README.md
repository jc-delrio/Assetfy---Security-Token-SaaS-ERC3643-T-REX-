# Backend
## API para TFM--Assetfy

### Pasos para la inicialización del proyecto:

1. Instalación de dependencias y librerias:
```shell
$ npm install
```

2. Preparar .env:
```.env
SUPABASE_URL=
SUPABASE_SERVICE_KEY=

RPC_URL=
RPC_API_KEY=
ETHERSCAN_API_KEY=

PLATFORM_PK=
EURD_ADDRESS=0x04a5F849741217d0E0eb3eAAf18462315214d3bE
TREX_FACTORY_ADDRESS=0x06D4fFB323eE0979E51AB6D1538e7e9eE4e042ba

ENCRYPTION_PASSWORD=ContraseñaSecretaDe32Caracteres123456789012
ZERODEV_PROJECT_ID=
```

3. Inicio de servicios en local:
```shell
$ node server.js
```