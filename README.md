<div align="center">
  <img src="https://img.shields.io/badge/Blockchain-EVM-3F3D56?style=for-the-badge&logo=ethereum&logoColor=white" alt="EVM Compatible" />
  <img src="https://img.shields.io/badge/Standard-ERC--3643%20(T--REX)-0052FF?style=for-the-badge&logo=web3dotjs&logoColor=white" alt="ERC-3643" />
  <img src="https://img.shields.io/badge/UX-ERC--4337%20(ZeroDev)-FF4A00?style=for-the-badge&logo=auth0&logoColor=white" alt="ERC-4337" />
  <img src="https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js Express" />
  <img src="https://img.shields.io/badge/Frontend-React%2019%20%7C%20Tailwind%20v4-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React 19 Tailwind v4" />
</div>

---

# 🌐 Assetfy: Multi-Tenant SaaS para la Tokenización de Activos Regulados

**Assetfy** es una plataforma SaaS (Software as a Service) multi-inquilino de última generación diseñada para la emisión, gestión y comercialización de **Security Tokens** (valores digitalizados o tokens de seguridad) bajo la normativa regulatoria europea y española (Ley del Mercado de Valores y MICA). 

Este proyecto constituye el **Trabajo de Fin de Máster (TFM)**, demostrando cómo la tecnología de contratos inteligentes puede automatizar el cumplimiento normativo a nivel de protocolo, mientras se ofrece una experiencia de usuario (UX) idéntica a la de una aplicación web tradicional.

---

## 🏛️ Decisiones de Diseño y Arquitectura

El diseño arquitectónico de **Assetfy** aborda de forma directa la barrera de adopción y complejidad técnica de la tecnología Blockchain para usuarios del mundo tradicional (Web2), resolviendo la fricción de entrada sin comprometer la rigidez regulatoria que exige el mercado financiero on-chain.

La plataforma se ha estructurado utilizando un modelo de **Arquitectura Híbrida en 4 Capas**, garantizando una separación clara de responsabilidades, seguridad en la custodia de claves y un cumplimiento normativo automatizado directamente a nivel de protocolo (on-chain):

```mermaid
graph TB
    %% Definición de Capas mediante Subgraphs
    subgraph Capa_Web2 ["Capa de Interfaz y Datos (Web2 UX)"]
        direction TB
        FE["🖥️ Frontend (React 19 + Tailwind v4)"]
        SB["💾 Supabase (Auth, Postgres & Storage)"]
        FE <-->|1. Auth & Sincronización| SB
    end

    subgraph Capa_Middleware ["Capa de Orquestación y Seguridad (Middleware)"]
        direction TB
        API["⚙️ API Backend (Express + Ethers v6)"]
        AES["🔑 Desencriptador AES-256 (En Memoria)"]
        SDK["📦 ZeroDev SDK (Kernel Client v3.1)"]
        
        API --->|2. Petición API / JWT| FE
        API <-->|3. Recupera PK cifrada| SB
        API --->|4. Desencripta PK| AES
        AES --->|5. Inicializa Signer Smart Account| SDK
    end

    subgraph Capa_Abstraction ["Capa de Abstracción de Cuentas (ERC-4337)"]
        direction TB
        BND["🚀 ZeroDev Bundler (Agrupador)"]
        PM["💰 ZeroDev Paymaster (Sponsor Gas)"]
        EP["🚪 EntryPoint Contract (v0.7)"]
        
        SDK --->|6. Envía UserOperation| BND
        BND --->|7. Solicita Patrocinio| PM
        PM --->|8. Transacción Gasless Firmada| EP
    end

    subgraph Capa_Web3 ["Capa Blockchain (EVM Compliance Core)"]
        direction TB
        STO["📜 CompanySTO (Lógica Preventa)"]
        EURD["🪙 EURD Mock (Pago ERC-20)"]
        T3643["💎 ERC-3643 Token (Asset Tokenizado)"]
        IR["🛡️ Identity Registry (Verificador)"]
        OID["🆔 ONCHAIN ID (Identity ERC-725/735)"]
        
        EP --->|9. Ejecuta Transacción| STO
        STO --->|10. Verifica Permisos & Transfiere| EURD
        STO --->|11. Completa STO & Batch Mint| T3643
        T3643 --->|12. Consulta KYC del inversor| IR
        IR --->|13. Valida Claim de KYC firmado| OID
    end

    %% Enlaces entre Capas
    Capa_Web2 -.-> Capa_Middleware
    Capa_Middleware -.-> Capa_Abstraction
    Capa_Abstraction -.-> Capa_Web3

    %% Estilos de los nodos
    style FE fill:#e0f7fa,stroke:#006064,stroke-width:2px
    style SB fill:#e8f5e9,stroke:#1b5e20,stroke-width:2px
    style API fill:#fff3e0,stroke:#e65100,stroke-width:2px
    style AES fill:#ffe0b2,stroke:#f57c00,stroke-width:1px
    style SDK fill:#fffde7,stroke:#fbc02d,stroke-width:2px
    style BND fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    style PM fill:#e8eaf6,stroke:#1a237e,stroke-width:2px
    style EP fill:#eceff1,stroke:#263238,stroke-width:2px
    style STO fill:#ffebee,stroke:#b71c1c,stroke-width:2px
    style EURD fill:#fceff1,stroke:#c62828,stroke-width:1px
    style T3643 fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    style IR fill:#e0f2f1,stroke:#004d40,stroke-width:2px
    style OID fill:#efebe9,stroke:#3e2723,stroke-width:2px
```

### Detalle de las Capas Arquitectónicas

#### A. Capa de Interfaz y Datos (Web2 UX)
* **Frontend**: Una SPA moderna construida con React 19 y maquetada dinámicamente con Tailwind v4. Proporciona paneles detallados para inversores (portafolio, balances, marketplace) y para empresas (creación de activos, control del ciclo de vida del STO).
* **Supabase Service**: Actúa como la pasarela de control del Multi-Tenant. Maneja la sesión y el inicio de sesión del usuario (Auth), almacena en caché la metadata de los activos que no requiere verificación regulatoria y gestiona el repositorio de imágenes (Storage) para los logotipos corporativos y las portadas de los proyectos.

#### B. Capa de Orquestación y Seguridad (Middleware)
* **El Orquestador Web3**: La API de Node.js + Express actúa como el cerebro de integración Web2-Web3. Los usuarios no firman transacciones directamente desde el navegador; en su lugar, el servidor procesa las solicitudes seguras mediante tokens JWT provistos por Supabase.
* **Seguridad de Llaves (Custodial Soberano Temporal)**: Cuando un usuario se registra, la plataforma genera una clave privada EOA única. Esta clave se cifra mediante un algoritmo simétrico **AES-256-CBC** y se almacena en base de datos.
* **Aislamiento en Memoria**: Solo cuando se ejecuta una operación on-chain (como invertir o iniciar financiación), el servidor recupera la clave cifrada, la descifra en memoria para firmar y procesar la transacción y luego desecha los datos sensibles, evitando riesgos de exposición permanente.

#### C. Capa de Abstracción de Cuentas (ERC-4337)
* **ZeroDev SDK & Kernel Accounts**: El backend utiliza el SDK de ZeroDev para instanciar una cuenta inteligente (Kernel Account v3.1) para cada usuario utilizando su clave privada como validador (ECDSA).
* **Bundler & Paymaster (Gasless UX)**: La transacción del usuario se firma localmente en el servidor como una `UserOperation`. Esta se envía al **ZeroDev Bundler** para ser empaquetada. Para omitir la fricción de que el usuario compre y tenga monedas nativas de la blockchain (como ETH/POL) para pagar el costo de red, el **ZeroDev Paymaster** financia el 100% de la ejecución, permitiendo que la interacción sea completamente gratuita para el usuario final.

#### D. Capa Blockchain (EVM Compliance Core)
* **Lógica STO y Custodia (`CompanySTO.sol`)**: Este contrato inteligente actúa como fideicomiso o *escrow*. Recibe el token de pago estable (**EURD Mock**, simulando dinero fiat digitalizado en formato ERC-20), parametriza mínimos y máximos de compra por inversor y gestiona el estado de la preventa (`PENDING`, `FINANCING`, `PAUSED`, `COMPLETED`, `CANCELLED`, `ENDED`). 
* **Regulación y Cumplimiento (`ERC-3643`)**: Al completarse la preventa, el contrato STO ejecuta un minteo masivo. El token de seguridad de Assetfy hereda el estándar **ERC-3643 (T-REX)**. Cada acuñación o transferencia es validada on-chain mediante el **Identity Registry**, verificando que tanto el inversor como la empresa posean un contrato de identidad soberano **ONCHAIN ID (ERC-725)** activo y un Claim de KYC válido del tipo requerido (**ERC-735**), devolviendo el control al emisor en caso de incumplimiento regulatorio.


### 1. Enfoque Multi-Tenant (SaaS Dinámico)
Cada empresa emisora dispone de un portal de inversión personalizado (`/company/:portal`) generado de forma dinámica.
* **Personalización Visual**: Logotipos, esquemas de color de marca y contenidos específicos se cargan dinámicamente desde el backend.
* **Aislamiento de Negocio**: Cada empresa emisora opera con su propio contrato inteligente **CompanySTO**, parametrizando sus propias rondas de financiación de forma soberana.

### 2. Abstracción de Cuentas (ERC-4337) mediante ZeroDev
Para suprimir la fricción típica de Web3 (creación de wallets externas como MetaMask, custodia de frases semilla y tenencia de criptomonedas nativas para pagar gas):
* **Smart Accounts**: Al registrarse (mediante credenciales tradicionales gestionadas con **Supabase Auth**), la plataforma genera una clave privada cifrada con AES-256 en base de datos.
* **Transacciones Patrocinadas (Gasless)**: A través del SDK de **ZeroDev** y el contrato **Kernel v3.1**, todas las transacciones realizadas por los inversores y empresas son enviadas como `UserOperations`. El backend orquesta un **Paymaster de ZeroDev** que patrocina el 100% de las tarifas de gas en la red de pruebas.
* **Ethers.js Wrapper**: En el backend, el cliente de la cuenta inteligente de ZeroDev se envuelve en un provider compatible con Ethers v6 (`KernelEIP1193Provider`), facilitando la reutilización de código estándar de interacción con smart contracts.

### 3. Identidad Descentralizada y KYC On-chain (ONCHAIN ID)
El cumplimiento normativo es el pilar del proyecto. En lugar de delegar el cumplimiento a bases de datos tradicionales (Web2), el estado de cumplimiento se gestiona en la blockchain mediante el estándar de identidad soberana **ONCHAIN ID**:
* **Despliegue de Identidades**: Cada inversor y empresa registrada tiene su propio contrato inteligente de identidad (**Identity**, basado en ERC-725/735).
* **Emisión de Claims**: La plataforma actúa como **Claim Issuer** de confianza. Tras pasar un proceso de verificación (simulado), la plataforma firma digitalmente un Claim de KYC (Topic 1: `VERIFIED_BY_PLATFORM`) y lo inyecta directamente en el contrato de identidad del usuario.
* **Integración con T-REX**: El contrato del activo valida on-chain las identidades involucradas en cada transferencia (incluso en la emisión de tokens) a través de un registro de identidades.

### 4. Sincronización Híbrida Web2/Web3 (Supabase + Blockchain)
* **Web2 (Supabase)**: Gestión de sesiones, metadata descriptiva de los activos, almacenamiento de archivos (logos corporativos, imágenes de portada de proyectos) y copias de lectura rápida del estado blockchain para optimizar la interfaz.
* **Web3 (EVM)**: Estado final de la propiedad de los tokens, contratos STO parametrizados, identidades descentralizadas y tokens de pago (EURD). El backend actúa como orquestador, actualizando la base de datos Supabase basándose en los recibos de transacciones confirmadas.

---

## 💎 Detalle de los Estándares ERC Utilizados

Un aspecto diferencial y crucial de este TFM es el uso combinado de varios de los estándares de la comunidad Ethereum (ERCs) más avanzados para la tokenización institucional:

| Estándar ERC | Nombre / Propósito | Implementación en el Proyecto |
| :--- | :--- | :--- |
| **`ERC-3643`** | **T-REX (Token for Regulated EXchanges)** | El token que representa el activo tokenizado. Integra compliance a nivel de contrato inteligente (heredado de Tokeny). |
| **`ERC-725`** | **Smart Contract-based Account / Identity** | La estructura base para las identidades de empresas e inversores on-chain. Almacena llaves y data asociada. |
| **`ERC-735`** | **Claim Evaluation Standard** | Estructura para añadir, remover y evaluar reclamaciones (ej. KYC aprobado por país) firmadas por emisores acreditados. |
| **`ERC-4337`** | **Account Abstraction (Kernel v3.1)** | Gestión de carteras sin frases semilla. Permite la ejecución de transacciones sin gas para el usuario final. |
| **`ERC-20`** | **Fungible Token Standard** | Utilizado para desplegar **EURD Mock**, una stablecoin simulada (1 EURD = 1 €) que actúa como pasarela de pago. |

### 🛠️ Profundización Técnica en ERC-3643 (T-REX)
El estándar **ERC-3643** utiliza un marco modular de identidades descentralizadas que permite la transferencia segura de valores financieros solo si se cumplen las condiciones regulatorias. 

```
┌────────────────────────────────────────────────────────┐
│                   ERC-3643 Token                       │
└──────────────────────────┬─────────────────────────────┘
                           │ 
                           ▼ (Valida identidad en transferencia)
┌────────────────────────────────────────────────────────┐
│              Identity Registry Contract                │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ├─► ¿Tiene Identity Contract registrado (ERC-725)?
                           ├─► ¿El país (ej: 724 España) está permitido?
                           ▼ 
┌────────────────────────────────────────────────────────┐
│             Identity Contract (ERC-735)                │
└──────────────────────────┬─────────────────────────────┘
                           │ 
                           ▼ (Busca Claim KYC firmado)
┌────────────────────────────────────────────────────────┐
│            Trusted Claims Issuer (Platform)            │
└────────────────────────────────────────────────────────┘
```

El token ERC-3643 no realiza transferencias arbitrarias directas. Cada llamada a `transfer()` o `transferFrom()` consulta internamente al **Identity Registry**:
1. **Identity Registry**: Verifica si las direcciones del emisor (`from`) y el receptor (`to`) tienen asociado un contrato inteligente de **Identidad (ERC-725)** en el registro oficial.
2. **Claim Registry**: Comprueba si las identidades poseen un Claim válido del tipo requerido (Topic 1: KYC) emitido por una entidad de confianza (**Trusted Claim Issuer**), en este caso, la clave de la plataforma Assetfy.
3. **Compliance Engine**: Verifica las reglas adicionales del token (ej. límites de tenencia de inversores individuales, restricciones geográficas basadas en códigos de país ISO como 724 para España).
4. **Batch Minting**: En nuestro contrato `CompanySTO.sol`, cuando la ronda de financiación se completa exitosamente, se hace un minteo masivo (`IToken(token).batchMint(...)`) a todos los inversores aprobados que participaron, optimizando los costes de ejecución on-chain.

---

## 📂 Estructura del Proyecto

El repositorio está estructurado en tres componentes interactuando entre sí para ofrecer la solución integral de Assetfy:

```
📂 TFM-Assetfy
├── 📂 assetfy-foundry      # Contratos inteligentes y entorno de desarrollo blockchain
│   ├── 📂 src              # Contratos Solidity principales (CompanySTO, EURDMock)
│   ├── 📂 test             # Batería de pruebas unitarias y fuzzing de los contratos
│   ├── 📂 script           # Scripts de despliegue inicial y automatizaciones de test
│   └── 📄 foundry.toml     # Configuración del compilador y optimizador de Foundry
│
├── 📂 assetfy-backend      # API REST y orquestador Web3 (Node.js + Express)
│   ├── 📂 abis             # Artifacts JSON cargados dinámicamente para interacción con la EVM
│   ├── 📂 src
│   │   ├── 📂 config       # Configuración de base de datos Supabase y credenciales ZeroDev
│   │   ├── 📂 controllers  # Controladores de negocio (Assets, Companies, Investors, STOs)
│   │   ├── 📂 routes       # Rutas expuestas a la aplicación cliente
│   │   ├── 📂 services     # AccountService (ZeroDev/Ethers), ContractService (Identity, Token)
│   │   └── 📂 utils        # Criptografía AES-256 y decodificadores de errores personalizados
│   └── 📄 server.js        # Punto de entrada principal de la API Express
│
└── 📂 assetfy-frontend     # Interfaz de usuario SPA (Vite + React 19 + TypeScript)
    └── 📂 src
        ├── 📂 components   # UI reutilizable: componentes base (ui), layouts y navegación
        ├── 📂 context      # Contextos React (Usuario, Proyectos, Financiaciones, Inversiones, Distribuciones, Portal)
        ├── 📂 hooks        # Hooks de acceso a contexto y utilidades (useUser, useBrandColor, etc.)
        ├── 📂 router       # Definición de rutas y control de acceso por rol
        │   ├── 📂 guards    # ProtectedRoute y PublicRoute (segregación empresa/inversor)
        │   └── 📂 routes    # Rutas por área (auth, market, projects, portfolio, investors, profile, errors)
        ├── 📂 modules      # Lógica de negocio organizada por áreas de negocio
        │   ├── 📂 auth      # Registro e inicio de sesión Multi-Tenant
        │   ├── 📂 market    # Marketplace público del portal de cada empresa
        │   ├── 📂 projects  # Creación, edición, ciclo de vida del STO y repartos de beneficios
        │   ├── 📂 portfolio # Balance de Security Tokens, EURD y visualización de retornos
        │   ├── 📂 investors # Panel de inversores de la empresa (estadísticas y perfiles)
        │   ├── 📂 profile   # Gestión de cuenta, personalización del portal e identidad on-chain
        │   └── 📂 error     # Páginas de error (404 / 401 / acceso no autorizado)
        ├── 📂 services     # Conector con Supabase y llamadas a la API Express (STO y distribuciones)
        ├── 📂 types        # Modelos de datos tipados (Company, Investor, Financing, Distribution...)
        ├── 📂 utils        # Utilidades de formato (moneda, números) y mapas de datos (regiones)
        ├── 📂 lib          # Funciones base compartidas (composición de clases)
        ├── 📄 main.tsx     # Punto de entrada: jerarquía de contextos y montaje del router
        └── 📄 App.css      # Sistema de estilos e identidad visual con Tailwind v4
```

---

## 🛠️ Herramientas y Tecnologías Usadas

### 🔗 Blockchain Core
* **Solidity ^0.8.17**: Lenguaje de programación de contratos inteligentes.
* **Foundry**: Herramienta de compilación ultrarrápida, tests basados en Solidity y scripts de despliegue deterministas.
* **OpenZeppelin Contracts**: Librerías auditadas para el control de acceso (`AccessControl`), pausado de emergencia (`Pausable`), prevención de reentrada (`ReentrancyGuard`) y estructuración de arrays en storage (`EnumerableMap`).
* **ERC-3643 T-REX Suite**: Contratos del estándar regulado integrando `IdentityRegistry`, `Identity`, `Token` y `TREXFactory`.

### 🎛️ Middleware & API Backend
* **Node.js & Express**: Servidor HTTP para orquestar la lógica fuera de la cadena.
* **Ethers.js v6 & Viem**: Interacción bidireccional y eficiente con la máquina virtual de Ethereum (EVM).
* **ZeroDev SDK & ECDSA Validator**: Implementación y despliegue programático de cuentas inteligentes ERC-4337.
* **Supabase Client**: Comunicación en tiempo real con la base de datos relacional y servicios de autenticación corporativa.
* **Crypto (AES-256-CBC)**: Cifrado robusto y simétrico de claves privadas temporales de usuarios Web2 en base de datos.

### 🎨 Frontend
* **React 19 & TypeScript**: Programación declarativa y tipado estricto para una interfaz de alta fiabilidad.
* **Vite**: Entorno de ejecución rápido y empaquetador eficiente de assets estáticos.
* **Tailwind CSS v4**: El último motor del framework CSS para maquetaciones estilizadas de alto impacto visual.
* **Shadcn UI & Radix UI**: Componentes de interfaz accesibles y pulidos que garantizan una experiencia Premium.
* **Framer Motion**: Micro-animaciones fluidas para transiciones interactivas en tarjetas de proyectos, botones y cargas de estado.
* **React Router**: Enrutado declarativo de la SPA con control de acceso por rol (empresa / inversor).
* **Sonner**: Notificaciones no intrusivas para el estado de las operaciones (inversiones, repartos y actualizaciones).

---

## 🚀 Instalación y Puesta en Marcha

Sigue estos pasos para levantar el ecosistema completo de **Assetfy** en tu entorno local de desarrollo:

### Prerrequisitos
* [Node.js](https://nodejs.org/) (versión v18 o superior).
* [Foundry](https://book.getfoundry.sh/getting-started/installation).
* [Supabase](https://supabase.com/).

---

### Paso 1: Configuración de Smart Contracts (Foundry)
1. Navega al directorio de contratos inteligentes:
   ```bash
   cd assetfy-foundry
   ```
2. Instala las dependencias y librerías externas de Solidity (OpenZeppelin y T-REX):
   ```bash
   forge install
   ```
3. Compila los contratos (se utiliza la optimización del compilador `--via-ir` debido a las variables complejas en pruebas de cobertura):
   ```bash
   forge build --via-ir
   ```
4. Configura el archivo `.env` en la raíz de `assetfy-foundry` con las credenciales de red (RPC de Sepolia, Clave de Etherscan y clave privada del desplegador de la plataforma con fondos SepoliaETH):
   ```env
   RPC_URL=https://eth-sepolia.g.alchemy.com/v2/tu-api-key
   ETHERSCAN_API_KEY=tu-clave-etherscan
   PLATFORM_PK=tu-clave-privada-sepolia
   ```
5. Carga las variables de entorno en tu terminal y despliega el token de pago **EURD** y la factoría **T-REX** en **Sepolia Testnet**:
   ```bash
   # Cargar variables
   source .env

   # Desplegar token de pago EURD
   forge script script/deployEURD.s.sol:DeployEURD --rpc-url $RPC_URL --private-key $PLATFORM_PK --broadcast --verify

   # Desplegar factoría T-REX
   forge script script/deployTREXFactory.s.sol:DeployTREXFactory --rpc-url $RPC_URL --private-key $PLATFORM_PK --broadcast --verify
   ```
   *Nota: Copia las direcciones de contrato verificadas y desplegadas en Sepolia para el siguiente paso.*

---

### Paso 2: Configuración del API Backend
1. Navega al directorio del backend:
   ```bash
   cd ../assetfy-backend
   ```
2. Instala las dependencias del servidor:
   ```bash
   npm install
   ```
3. Crea un archivo `.env` tomando como base las variables descritas en la estructura y rellena los campos conectándolos a Sepolia:
   * `SUPABASE_URL` y `SUPABASE_SERVICE_KEY`: Datos de tu proyecto Supabase.
   * `RPC_URL`: Enlace al nodo RPC de Sepolia (Alchemy, Infura, etc.).
   * `PLATFORM_PK`: Clave privada del administrador de la plataforma en Sepolia (con fondos SepoliaETH para transacciones y deploys de ONCHAIN ID).
   * `EURD_ADDRESS` y `TREX_FACTORY_ADDRESS`: Direcciones obtenidas en el despliegue del paso anterior en Sepolia.
   * `ZERODEV_PROJECT_ID`: Tu ID de proyecto para patrocinar gas en la red de pruebas Sepolia mediante ZeroDev.
4. Inicia el servidor de la API Express en modo desarrollo:
   ```bash
   npm run dev
   ```

---

### Paso 3: Configuración del Frontend
1. Navega al directorio del cliente frontend:
   ```bash
   cd ../assetfy-frontend
   ```
2. Instala los paquetes requeridos por la interfaz:
   ```bash
   npm install
   ```
3. Configura el archivo `.env` local para enlazar con los servicios:
   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-clave-publica-anonima
   VITE_API_URL=http://localhost:3000
   ```
4. Lanza el servidor de desarrollo local de Vite:
   ```bash
   npm run dev
   ```

Abre tu navegador en `http://localhost:5173` y disfruta de la experiencia premium de **Assetfy**.

---

## 🧪 Cobertura de Pruebas y Calidad de Código (Foundry)

Para asegurar la robustez matemática, la inmutabilidad de los flujos de negocio y la ausencia de vulnerabilidades críticas (como reentradas, desbordamientos de fondos o violaciones de permisos), se ha implementado una robusta batería de pruebas automatizadas en Solidity en el archivo [`CompanySTO.t.sol`](file:///c:/Users/Juan%20Carlos/Desktop/Juan%20Carlos/Master%20BlockChain/TFM/TFM%201.0/assetfy-foundry/test/CompanySTO.t.sol) usando el framework de pruebas de **Foundry** (`forge-std/Test.sol`).

La suite de pruebas simula un entorno multicontrato realista desplegando el token de pago **EURDMock** y un contrato simulado del estándar regulado **MockTREX** que emula las firmas de acuñación (`mint` y `batchMint`), aislando la lógica de la STO para optimizar la velocidad y fiabilidad de los tests.

La batería de pruebas se divide en tres niveles fundamentales:

### 1. Pruebas Unitarias de Transición de Estados
Validan que el ciclo de vida del contrato inteligente STO cumpla rigurosamente con la máquina de estados definida en el código:

* **`test_startFinancing`**: Comprueba que la empresa emisora pueda iniciar una ronda parametrizando el precio, suministro, mínimos/máximos de inversión y permisos de rechazo. Evalúa los casos de error arrojando excepciones personalizadas (`ErrorPriceZero`, `ErrorSupplyZero`).
* **`test_invest`**: Simula inversores adquiriendo tokens. Verifica que la transferencia de `EURD` al contrato *escrow* STO sea exacta, actualice los saldos del inversor, incremente los fondos acumulados del activo y rechace transacciones no permitidas (como inversiones fuera de los límites mínimo/máximo).
* **`test_cancelFinancing`**: Asegura que si una ronda es cancelada por la empresa emisora, los fondos aportados por todos los inversores sean **reintegrados al 100%** de forma automática y los registros internos queden limpios.
* **`test_completeFinancing`**: Valida que al completar la ronda, los fondos en `EURD` se transfieran a la tesorería de la empresa emisora y se ejecute el minteo masivo (`batchMint`) de los Security Tokens a los inversores registrados.
* **`test_pauseFinancing` / `test_unpauseFinancing`**: Verifica que las funciones de pausa administrativa operen correctamente, bloqueando las inversiones mientras dure la pausa y arrojando excepciones si se intenta pausar en un estado inválido.
* **`test_rejectInvestment` / `test_invest_RejectsDisabled`**: Prueba la lógica de desistimiento del inversor. Si la ronda se pausa, el inversor puede retirar sus fondos si la STO se configuró con `allowRejects` habilitado. En caso contrario, se valida que el contrato impida el reembolso arrojando la excepción `ErrorNotAllowRejects`.
* **`test_financing_completed_and_start_again`**: Verifica la capacidad multi-ronda del contrato, demostrando que un mismo token puede pasar de estado `COMPLETED` a una nueva financiación con diferentes precios y suministros de forma segura.

### 2. Pruebas de Fuzzing (Basadas en Propiedades)
Utilizan el motor de fuzzing de Foundry para inyectar miles de entradas de datos aleatorias semi-acotadas en una sola ejecución para encontrar condiciones de desborde o fallos matemáticos ocultos:

* **`testFuzz_startFinancing`**: Ejecuta el inicio de financiaciones con rangos aleatorios de precio y suministro acotados dinámicamente entre `1` y `uint128.max`. Valida que las asignaciones matemáticas de almacenamiento mantengan siempre la coherencia del estado.
* **`testFuzz_invest`**: Ejecuta inversiones de tamaños de compra aleatorios acotados por el suministro máximo. Proclama como invariante matemática que el saldo disponible decrezca de forma exacta al volumen de compra y los fondos recaudados en custodia aumenten de forma idéntica al coste total de la operación sin producir desviaciones por redondeo.

### 3. Pruebas de Fuzzing de Ciclo de Vida Completo (Multi-Asset Stateful Fuzzing)
* **`testFuzz_FullLifecycle_MultiAsset`**: El test más sofisticado de la suite. Ejecuta un flujo de ciclo de vida completo inyectando valores aleatorios sobre múltiples activos concurrentes de la misma empresa (Token A y Token B). El test simula inversiones cruzadas, la pausa de un activo, el desistimiento y cobro de un inversor, la reinversión del capital en el segundo token y la posterior finalización exitosa de ambos STO. 
  
  Este test comprueba de manera rigurosa que las invariants del protocolo (las sumas de saldos ERC-20, los balances totales de la tesorería y el estado lógico final del STO) se mantengan **100% correctas y seguras bajo cualquier patrón y secuencia aleatoria de eventos en la blockchain**.

---

## 🛡️ Flujo de Operación del Protocolo (KYC + Inversión)

El siguiente flujo describe paso a paso cómo se coordinan la API, Supabase, la red EVM y los contratos inteligentes durante la inversión en un activo:

```mermaid
sequenceDiagram
    autonumber
    actor Investor as 👤 Inversor
    participant Client as 🖥️ Frontend
    participant Server as ⚙️ API Backend
    participant DB as 💾 Supabase DB
    participant Chain as ⛓️ Blockchain (STO Contract)

    Investor->>Client: Clic en "Invertir EURD"
    Client->>Server: POST /api/sto/invest (companyId, userId, tokenAddress, amount, price)
    Server->>DB: Obtiene clave privada cifrada del inversor
    DB-->>Server: Retorna clave cifrada
    Server->>Server: Desencripta con AES-256 e inicia Wallet ZeroDev (ERC-4337)
    
    rect rgb(240, 248, 255)
        note right of Server: Flujo de Cumplimiento Normativo (KYC) on-chain
        Server->>Server: Comprueba identidad en DB. Si no existe, despliega ONCHAINID (ERC-725/735)
        Server->>Chain: Registra identidad en T-REX Identity Registry (si no estaba registrada)
        Server->>Chain: Inyecta Claim de KYC firmado por la plataforma (Claim Issuer)
    end
    
    Server->>Chain: Asegura Aprobación (ensureAllowance) de EURD al STO
    Server->>Chain: Ejecuta invest(tokenAddress, amount)
    Chain->>Chain: Verifica identidad del inversor en Identity Registry on-chain
    alt Si identidad tiene KYC Válido
        Chain->>Chain: Transfiere EURD del inversor al contrato STO
        Chain-->>Server: Retorna recibo de transacción exitosa (Tx Hash)
        Server->>DB: Actualiza supply de financiación y registra inversión
        Server-->>Client: Retorna success y Tx Hash
        Client-->>Investor: Muestra modal de confirmación con animación 🎉
    else Si identidad NO está verificada
        Chain-->>Server: Revierte transacción (Error: Identity not verified)
        Server-->>Client: Retorna error decodificado
        Client-->>Investor: Muestra alerta de error en cumplimiento ⚠️
    end
```

---

## 📃 Licencia
Este proyecto es de código abierto y está licenciado bajo los términos de la Licencia **Apache 2.0**.    
[Licencia](./LICENSE)
---
<div align="center">
  <sub>Desarrollado como Trabajo de Fin de Máster para la obtención del título de Máster en Ingeniería y Desarrollo Blockchain. 2026.</sub>
</div>
