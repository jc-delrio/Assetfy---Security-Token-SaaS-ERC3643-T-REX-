<div align="center">
  <img src="https://img.shields.io/badge/Blockchain-EVM-3F3D56?style=for-the-badge&logo=ethereum&logoColor=white" alt="EVM Compatible" />
  <img src="https://img.shields.io/badge/Standard-ERC--3643%20(T--REX)-0052FF?style=for-the-badge&logo=web3dotjs&logoColor=white" alt="ERC-3643" />
  <img src="https://img.shields.io/badge/UX-ERC--4337%20(ZeroDev)-FF4A00?style=for-the-badge&logo=auth0&logoColor=white" alt="ERC-4337" />
  <img src="https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js Express" />
  <img src="https://img.shields.io/badge/Frontend-React%2019%20%7C%20Tailwind%20v4-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React 19 Tailwind v4" />
</div>

---

# 🌐 Assetfy: Multi-Tenant SaaS for Regulated Asset Tokenization

**Assetfy** is a next-generation multi-tenant SaaS (Software as a Service) platform designed for the issuance, management, and trading of **Security Tokens** (digitized securities or security tokens) under the European and Spanish regulatory frameworks (Securities Market Law and MiCA).

This project constitutes a **Master's Thesis (TFM)**, demonstrating how smart contract technology can automate regulatory compliance at the protocol level, while offering a user experience (UX) identical to that of a traditional web application.

---

## 🏛️ Design and Architecture Decisions

The architectural design of **Assetfy** directly addresses the adoption barrier and technical complexity of Blockchain technology for traditional (Web2) users, resolving entry friction without compromising the regulatory strictness demanded by the on-chain financial market.

The platform has been structured using a **4-Layer Hybrid Architecture** model, ensuring a clear separation of responsibilities, security in key custody, and automated regulatory compliance directly at the protocol level (on-chain):

```mermaid
graph TB
    %% Definitions of Layers through Subgraphs
    subgraph Capa_Web2 ["Interface and Data Layer (Web2 UX)"]
        direction TB
        FE["🖥️ Frontend (React 19 + Tailwind v4)"]
        SB["💾 Supabase (Auth, Postgres & Storage)"]
        FE <-->|1. Auth & Synchronization| SB
    end

    subgraph Capa_Middleware ["Orchestration and Security Layer (Middleware)"]
        direction TB
        API["⚙️ API Backend (Express + Ethers v6)"]
        AES["🔑 AES-256 Decryptor (In Memory)"]
        SDK["📦 ZeroDev SDK (Kernel Client v3.1)"]
        
        API --->|2. API Request / JWT| FE
        API <-->|3. Retrieves encrypted PK| SB
        API --->|4. Decrypts PK| AES
        AES --->|5. Initializes Signer Smart Account| SDK
    end

    subgraph Capa_Abstraction ["Account Abstraction Layer (ERC-4337)"]
        direction TB
        BND["🚀 ZeroDev Bundler"]
        PM["💰 ZeroDev Paymaster (Gas Sponsor)"]
        EP["🚪 EntryPoint Contract (v0.7)"]
        
        SDK --->|6. Sends UserOperation| BND
        BND --->|7. Requests Sponsorship| PM
        PM --->|8. Signed Gasless Transaction| EP
    end

    subgraph Capa_Web3 ["Blockchain Layer (EVM Compliance Core)"]
        direction TB
        STO["📜 CompanySTO (Presale Logic)"]
        EURD["🪙 EURD Mock (ERC-20 Payment)"]
        T3643["💎 ERC-3643 Token (Tokenized Asset)"]
        IR["🛡️ Identity Registry (Verifier)"]
        OID["🆔 ONCHAIN ID (Identity ERC-725/735)"]
        
        EP --->|9. Executes Transaction| STO
        STO --->|10. Verifies Permissions & Transfers| EURD
        STO --->|11. Completes STO & Batch Mint| T3643
        T3643 --->|12. Checks investor KYC| IR
        IR --->|13. Validates signed KYC Claim| OID
    end

    %% Links between Layers
    Capa_Web2 -.-> Capa_Middleware
    Capa_Middleware -.-> Capa_Abstraction
    Capa_Abstraction -.-> Capa_Web3

    %% Node styles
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

### Architectural Layers Detail

#### A. Interface and Data Layer (Web2 UX)
* **Frontend**: A modern SPA built with React 19 and dynamically styled with Tailwind v4. Provides detailed dashboards for investors (portfolio, balances, marketplace) and companies (asset creation, STO lifecycle control).
* **Supabase Service**: Acts as the Multi-Tenant control gateway. Manages user sessions and login (Auth), caches asset metadata that does not require regulatory verification, and manages the image repository (Storage) for corporate logos and project covers.

#### B. Orchestration and Security Layer (Middleware)
* **Web3 Orchestrator**: The Node.js + Express API acts as the Web2-Web3 integration brain. Users do not sign transactions directly from the browser; instead, the server processes secure requests via JWT tokens provided by Supabase.
* **Key Security (Temporary Sovereign Custodial)**: When a user registers, the platform generates a unique EOA private key. This key is encrypted using a symmetric **AES-256-CBC** algorithm and stored in the database.
* **In-Memory Isolation**: Only when an on-chain operation is executed (such as investing or starting financing) does the server retrieve the encrypted key, decrypt it in memory to sign and process the transaction, and then discards the sensitive data, avoiding permanent exposure risks.

#### C. Account Abstraction Layer (ERC-4337)
* **ZeroDev SDK & Kernel Accounts**: The backend uses the ZeroDev SDK to instantiate a smart account (Kernel Account v3.1) for each user using their private key as a validator (ECDSA).
* **Bundler & Paymaster (Gasless UX)**: The user's transaction is signed locally on the server as a `UserOperation`. This is sent to the **ZeroDev Bundler** to be packaged. To remove the friction of the user buying and holding native blockchain coins (like ETH/POL) to pay the network cost, the **ZeroDev Paymaster** sponsors 100% of the execution, allowing the interaction to be completely free for the end user.

#### D. Blockchain Layer (EVM Compliance Core)
* **STO Logic and Custody (`CompanySTO.sol`)**: This smart contract acts as a trust or *escrow*. It receives the stable payment token (**EURD Mock**, simulating digitized fiat money in ERC-20 format), parameterizes minimum and maximum purchases per investor, and manages the presale state (`PENDING`, `FINANCING`, `PAUSED`, `COMPLETED`, `CANCELLED`, `ENDED`). 
* **Regulation and Compliance (`ERC-3643`)**: Upon completion of the presale, the STO contract executes a mass minting. The Assetfy security token inherits the **ERC-3643 (T-REX)** standard. Each minting or transfer is validated on-chain via the **Identity Registry**, verifying that both the investor and the company possess an active sovereign identity contract **ONCHAIN ID (ERC-725)** and a valid KYC Claim of the required type (**ERC-735**), returning control to the issuer in case of regulatory non-compliance.


### 1. Multi-Tenant Approach (Dynamic SaaS)
Each issuing company has a custom investment portal (`/company/:portal`) generated dynamically.
* **Visual Customization**: Logos, brand color schemes, and specific content are dynamically loaded from the backend.
* **Business Isolation**: Each issuing company operates with its own **CompanySTO** smart contract, parameterizing its own financing rounds sovereignly.

### 2. Account Abstraction (ERC-4337) via ZeroDev
To remove typical Web3 friction (creating external wallets like MetaMask, keeping seed phrases, and holding native cryptocurrencies to pay for gas):
* **Smart Accounts**: Upon registration (using traditional credentials managed with **Supabase Auth**), the platform generates a private key encrypted with AES-256 in the database.
* **Sponsored Transactions (Gasless)**: Through the **ZeroDev** SDK and the **Kernel v3.1** contract, all transactions made by investors and companies are sent as `UserOperations`. The backend orchestrates a **ZeroDev Paymaster** that sponsors 100% of the gas fees on the testnet.
* **Ethers.js Wrapper**: In the backend, the ZeroDev smart account client is wrapped in an Ethers v6 compatible provider (`KernelEIP1193Provider`), facilitating the reuse of standard code for interacting with smart contracts.

### 3. Decentralized Identity and On-chain KYC (ONCHAIN ID)
Regulatory compliance is the pillar of the project. Instead of delegating compliance to traditional databases (Web2), the compliance state is managed on the blockchain through the sovereign identity standard **ONCHAIN ID**:
* **Identity Deployment**: Each registered investor and company has its own identity smart contract (**Identity**, based on ERC-725/735).
* **Claims Issuance**: The platform acts as a trusted **Claim Issuer**. After passing a (simulated) verification process, the platform digitally signs a KYC Claim (Topic 1: `VERIFIED_BY_PLATFORM`) and injects it directly into the user's identity contract.
* **T-REX Integration**: The asset contract validates the identities involved in each transfer on-chain (even in token issuance) through an identity registry.

### 4. Hybrid Web2/Web3 Synchronization (Supabase + Blockchain)
* **Web2 (Supabase)**: Session management, descriptive asset metadata, file storage (corporate logos, project cover images), and fast-read copies of the blockchain state to optimize the interface.
* **Web3 (EVM)**: Final token ownership state, parameterized STO contracts, decentralized identities, and payment tokens (EURD). The backend acts as an orchestrator, updating the Supabase database based on confirmed transaction receipts.

---

## 💎 Detail of the Used ERC Standards

A differential and crucial aspect of this Master's Thesis is the combined use of several of the most advanced Ethereum community standards (ERCs) for institutional tokenization:

| ERC Standard | Name / Purpose | Project Implementation |
| :--- | :--- | :--- |
| **`ERC-3643`** | **T-REX (Token for Regulated EXchanges)** | The token representing the tokenized asset. Integrates compliance at the smart contract level (inherited from Tokeny). |
| **`ERC-725`** | **Smart Contract-based Account / Identity** | The base structure for company and investor identities on-chain. Stores keys and associated data. |
| **`ERC-735`** | **Claim Evaluation Standard** | Structure to add, remove, and evaluate claims (e.g., KYC approved by country) signed by accredited issuers. |
| **`ERC-4337`** | **Account Abstraction (Kernel v3.1)** | Wallet management without seed phrases. Allows the execution of gasless transactions for the end user. |
| **`ERC-20`** | **Fungible Token Standard** | Used to deploy **EURD Mock**, a simulated stablecoin (1 EURD = 1 €) that acts as a payment gateway. |

### 🛠️ Technical Deep Dive into ERC-3643 (T-REX)
The **ERC-3643** standard uses a modular decentralized identity framework that allows the secure transfer of financial securities only if regulatory conditions are met. 

```
┌────────────────────────────────────────────────────────┐
│                   ERC-3643 Token                       │
└──────────────────────────┬─────────────────────────────┘
                           │ 
                           ▼ (Validates identity on transfer)
┌────────────────────────────────────────────────────────┐
│              Identity Registry Contract                │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ├─► Has registered Identity Contract (ERC-725)?
                           ├─► Is the country (e.g., 724 Spain) allowed?
                           ▼ 
┌────────────────────────────────────────────────────────┐
│             Identity Contract (ERC-735)                │
└──────────────────────────┬─────────────────────────────┘
                           │ 
                           ▼ (Searches for signed KYC Claim)
┌────────────────────────────────────────────────────────┐
│            Trusted Claims Issuer (Platform)            │
└────────────────────────────────────────────────────────┘
```

The ERC-3643 token does not perform direct arbitrary transfers. Each call to `transfer()` or `transferFrom()` internally queries the **Identity Registry**:
1. **Identity Registry**: Verifies if the sender (`from`) and receiver (`to`) addresses have an associated **Identity (ERC-725)** smart contract in the official registry.
2. **Claim Registry**: Checks if the identities possess a valid Claim of the required type (Topic 1: KYC) issued by a trusted entity (**Trusted Claim Issuer**), in this case, the Assetfy platform's key.
3. **Compliance Engine**: Verifies the token's additional rules (e.g., individual investor holding limits, geographic restrictions based on ISO country codes like 724 for Spain).
4. **Batch Minting**: In our `CompanySTO.sol` contract, when the financing round is successfully completed, a mass minting (`IToken(token).batchMint(...)`) is made to all approved investors who participated, optimizing on-chain execution costs.

---

## 📂 Project Structure

The repository is structured into three components interacting with each other to offer Assetfy's comprehensive solution:

```
📂 TFM-Assetfy
├── 📂 assetfy-foundry      # Smart contracts and blockchain development environment
│   ├── 📂 src              # Main Solidity contracts (CompanySTO, EURDMock)
│   ├── 📂 test             # Unit test suite and contract fuzzing
│   ├── 📂 script           # Initial deployment scripts and test automations
│   └── 📄 foundry.toml     # Foundry compiler and optimizer configuration
│
├── 📂 assetfy-backend      # REST API and Web3 orchestrator (Node.js + Express)
│   ├── 📂 abis             # JSON Artifacts dynamically loaded for EVM interaction
│   ├── 📂 src
│   │   ├── 📂 config       # Supabase database configuration and ZeroDev credentials
│   │   ├── 📂 controllers  # Business controllers (Assets, Companies, Investors, STOs)
│   │   ├── 📂 routes       # Routes exposed to the client application
│   │   ├── 📂 services     # AccountService (ZeroDev/Ethers), ContractService (Identity, Token)
│   │   └── 📂 utils        # AES-256 cryptography and custom error decoders
│   └── 📄 server.js        # Express API main entry point
│
└── 📂 assetfy-frontend     # SPA User Interface (Vite + React 19 + TypeScript)
    └── 📂 src
        ├── 📂 components   # Reusable UI: base components (ui), layouts, and navigation
        ├── 📂 context      # React Contexts (User, Projects, Financings, Investments, Distributions, Portal)
        ├── 📂 hooks        # Context access hooks and utilities (useUser, useBrandColor, etc.)
        ├── 📂 router       # Route definition and role-based access control
        │   ├── 📂 guards    # ProtectedRoute and PublicRoute (company/investor segregation)
        │   └── 📂 routes    # Routes by area (auth, market, projects, portfolio, investors, profile, errors)
        ├── 📂 modules      # Business logic organized by business areas
        │   ├── 📂 auth      # Multi-Tenant Registration and Login
        │   ├── 📂 market    # Public marketplace of each company's portal
        │   ├── 📂 projects  # Creation, editing, STO lifecycle, and profit distribution
        │   ├── 📂 portfolio # Security Tokens balance, EURD, and returns visualization
        │   ├── 📂 investors # Company investors dashboard (statistics and profiles)
        │   ├── 📂 profile   # Account management, portal customization, and on-chain identity
        │   └── 📂 error     # Error pages (404 / 401 / unauthorized access)
        ├── 📂 services     # Supabase connector and Express API calls (STO and distributions)
        ├── 📂 types        # Typed data models (Company, Investor, Financing, Distribution...)
        ├── 📂 utils        # Formatting utilities (currency, numbers) and data maps (regions)
        ├── 📂 lib          # Shared base functions (class composition)
        ├── 📄 main.tsx     # Entry point: context hierarchy and router mounting
        └── 📄 App.css      # Styling system and visual identity with Tailwind v4
```

---

## 🛠️ Tools and Technologies Used

### 🔗 Blockchain Core
* **Solidity ^0.8.17**: Smart contract programming language.
* **Foundry**: Ultra-fast compilation tool, Solidity-based tests, and deterministic deployment scripts.
* **OpenZeppelin Contracts**: Audited libraries for access control (`AccessControl`), emergency pausing (`Pausable`), reentrancy prevention (`ReentrancyGuard`), and storage array structuring (`EnumerableMap`).
* **ERC-3643 T-REX Suite**: Regulated standard contracts integrating `IdentityRegistry`, `Identity`, `Token`, and `TREXFactory`.

### 🎛️ Middleware & API Backend
* **Node.js & Express**: HTTP server to orchestrate off-chain logic.
* **Ethers.js v6 & Viem**: Bidirectional and efficient interaction with the Ethereum Virtual Machine (EVM).
* **ZeroDev SDK & ECDSA Validator**: Programmatic implementation and deployment of ERC-4337 smart accounts.
* **Supabase Client**: Real-time communication with the relational database and corporate authentication services.
* **Crypto (AES-256-CBC)**: Robust and symmetric encryption of Web2 users' temporary private keys in the database.

### 🎨 Frontend
* **React 19 & TypeScript**: Declarative programming and strict typing for a highly reliable interface.
* **Vite**: Fast execution environment and efficient static asset bundler.
* **Tailwind CSS v4**: The latest CSS framework engine for highly visual styled layouts.
* **Shadcn UI & Radix UI**: Accessible and polished interface components ensuring a Premium experience.
* **Framer Motion**: Fluid micro-animations for interactive transitions in project cards, buttons, and state loading.
* **React Router**: Declarative SPA routing with role-based access control (company / investor).
* **Sonner**: Non-intrusive notifications for operation status (investments, distributions, and updates).

---

## 🚀 Installation and Setup

Follow these steps to set up the complete **Assetfy** ecosystem in your local development environment:

### Prerequisites
* [Node.js](https://nodejs.org/) (version v18 or higher).
* [Foundry](https://book.getfoundry.sh/getting-started/installation).
* [Supabase](https://supabase.com/).

---

### Step 1: Smart Contracts Setup (Foundry)
1. Navigate to the smart contracts directory:
   ```bash
   cd assetfy-foundry
   ```
2. Install dependencies and external Solidity libraries (OpenZeppelin and T-REX):
   ```bash
   forge install
   ```
3. Compile the contracts (compiler optimization `--via-ir` is used due to complex variables in coverage tests):
   ```bash
   forge build --via-ir
   ```
4. Configure the `.env` file in the root of `assetfy-foundry` with network credentials (Sepolia RPC, Etherscan Key, and platform deployer private key with SepoliaETH funds):
   ```env
   RPC_URL=https://eth-sepolia.g.alchemy.com/v2/your-api-key
   ETHERSCAN_API_KEY=your-etherscan-key
   PLATFORM_PK=your-sepolia-private-key
   ```
5. Load environment variables into your terminal and deploy the **EURD** payment token and the **T-REX** factory on **Sepolia Testnet**:
   ```bash
   # Load variables
   source .env

   # Deploy EURD payment token
   forge script script/deployEURD.s.sol:DeployEURD --rpc-url $RPC_URL --private-key $PLATFORM_PK --broadcast --verify

   # Deploy T-REX factory
   forge script script/deployTREXFactory.s.sol:DeployTREXFactory --rpc-url $RPC_URL --private-key $PLATFORM_PK --broadcast --verify
   ```
   *Note: Copy the verified and deployed contract addresses on Sepolia for the next step.*

---

### Step 2: API Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd ../assetfy-backend
   ```
2. Install server dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on the variables described in the structure and fill in the fields connecting them to Sepolia:
   * `SUPABASE_URL` and `SUPABASE_SERVICE_KEY`: Your Supabase project data.
   * `RPC_URL`: Link to the Sepolia RPC node (Alchemy, Infura, etc.).
   * `PLATFORM_PK`: Platform administrator private key on Sepolia (with SepoliaETH funds for transactions and ONCHAIN ID deployments).
   * `EURD_ADDRESS` and `TREX_FACTORY_ADDRESS`: Addresses obtained from the deployment in the previous step on Sepolia.
   * `ZERODEV_PROJECT_ID`: Your project ID to sponsor gas on the Sepolia testnet via ZeroDev.
4. Start the Express API server in development mode:
   ```bash
   npm run dev
   ```

---

### Step 3: Frontend Setup
1. Navigate to the frontend client directory:
   ```bash
   cd ../assetfy-frontend
   ```
2. Install packages required by the interface:
   ```bash
   npm install
   ```
3. Configure the local `.env` file to link with the services:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anonymous-public-key
   VITE_API_URL=http://localhost:3000
   ```
4. Launch the Vite local development server:
   ```bash
   npm run dev
   ```

Open your browser at `http://localhost:5173` and enjoy the **Assetfy** premium experience.

---

## 🧪 Test Coverage and Code Quality (Foundry)

To ensure mathematical robustness, business flow immutability, and the absence of critical vulnerabilities (like reentrancy, funds overflow, or permission violations), a robust battery of automated Solidity tests has been implemented in the [`CompanySTO.t.sol`](file:///c:/Users/Juan%20Carlos/Desktop/Juan%20Carlos/Master%20BlockChain/TFM/TFM%201.0/assetfy-foundry/test/CompanySTO.t.sol) file using the **Foundry** test framework (`forge-std/Test.sol`).

The test suite simulates a realistic multi-contract environment by deploying the **EURDMock** payment token and a simulated contract of the **MockTREX** regulated standard that emulates minting signatures (`mint` and `batchMint`), isolating the STO logic to optimize test speed and reliability.

The test battery is divided into three fundamental levels:

### 1. State Transition Unit Tests
Validate that the STO smart contract lifecycle strictly complies with the state machine defined in the code:

* **`test_startFinancing`**: Checks that the issuing company can start a round by parameterizing price, supply, investment minimums/maximums, and rejection permissions. Evaluates error cases by throwing custom exceptions (`ErrorPriceZero`, `ErrorSupplyZero`).
* **`test_invest`**: Simulates investors acquiring tokens. Verifies that the `EURD` transfer to the STO *escrow* contract is exact, updates investor balances, increments the asset's accumulated funds, and rejects disallowed transactions (like investments outside the min/max limits).
* **`test_cancelFinancing`**: Ensures that if a round is canceled by the issuing company, the funds contributed by all investors are **100% automatically refunded** and internal records are cleared.
* **`test_completeFinancing`**: Validates that upon completing the round, the `EURD` funds are transferred to the issuing company's treasury, and the mass minting (`batchMint`) of Security Tokens to registered investors is executed.
* **`test_pauseFinancing` / `test_unpauseFinancing`**: Verifies that administrative pause functions operate correctly, blocking investments while the pause lasts and throwing exceptions if attempting to pause in an invalid state.
* **`test_rejectInvestment` / `test_invest_RejectsDisabled`**: Tests investor withdrawal logic. If the round is paused, the investor can withdraw their funds if the STO was configured with `allowRejects` enabled. Otherwise, it validates that the contract prevents the refund by throwing the `ErrorNotAllowRejects` exception.
* **`test_financing_completed_and_start_again`**: Verifies the multi-round capability of the contract, demonstrating that a single token can transition from a `COMPLETED` state to a new financing round with different prices and supplies safely.

### 2. Fuzzing Tests (Property-Based)
They use Foundry's fuzzing engine to inject thousands of semi-bounded random data entries in a single run to find overflow conditions or hidden mathematical flaws:

* **`testFuzz_startFinancing`**: Executes the start of financings with random price and supply ranges dynamically bounded between `1` and `uint128.max`. Validates that mathematical storage assignments always maintain state consistency.
* **`testFuzz_invest`**: Executes investments with random purchase sizes bounded by the maximum supply. Proclaims as a mathematical invariant that the available balance decreases exactly by the purchase volume, and the collected funds in custody increase identically to the total cost of the operation without producing rounding deviations.

### 3. Full Lifecycle Fuzzing Tests (Multi-Asset Stateful Fuzzing)
* **`testFuzz_FullLifecycle_MultiAsset`**: The most sophisticated test in the suite. Executes a full lifecycle flow by injecting random values across multiple concurrent assets of the same company (Token A and Token B). The test simulates cross-investments, pausing an asset, an investor's withdrawal and refund, capital reinvestment in the second token, and the subsequent successful completion of both STOs. 
  
  This test rigorously checks that protocol invariants (ERC-20 balance sums, total treasury balances, and the final logical state of the STO) remain **100% correct and secure under any pattern and random sequence of events on the blockchain**.

---

## 🛡️ Protocol Operation Flow (KYC + Investment)

The following flow describes step-by-step how the API, Supabase, EVM network, and smart contracts coordinate during investment in an asset:

```mermaid
sequenceDiagram
    autonumber
    actor Investor as 👤 Investor
    participant Client as 🖥️ Frontend
    participant Server as ⚙️ API Backend
    participant DB as 💾 Supabase DB
    participant Chain as ⛓️ Blockchain (STO Contract)

    Investor->>Client: Click "Invest EURD"
    Client->>Server: POST /api/sto/invest (companyId, userId, tokenAddress, amount, price)
    Server->>DB: Gets investor's encrypted private key
    DB-->>Server: Returns encrypted key
    Server->>Server: Decrypts with AES-256 and starts ZeroDev Wallet (ERC-4337)
    
    rect rgb(240, 248, 255)
        note right of Server: On-chain Regulatory Compliance Flow (KYC)
        Server->>Server: Checks identity in DB. If none, deploys ONCHAINID (ERC-725/735)
        Server->>Chain: Registers identity in T-REX Identity Registry (if not registered)
        Server->>Chain: Injects KYC Claim signed by platform (Claim Issuer)
    end
    
    Server->>Chain: Ensures Allowance of EURD to STO
    Server->>Chain: Executes invest(tokenAddress, amount)
    Chain->>Chain: Verifies investor identity in on-chain Identity Registry
    alt If identity has Valid KYC
        Chain->>Chain: Transfers EURD from investor to STO contract
        Chain-->>Server: Returns successful transaction receipt (Tx Hash)
        Server->>DB: Updates financing supply and registers investment
        Server-->>Client: Returns success and Tx Hash
        Client-->>Investor: Shows confirmation modal with animation 🎉
    else If identity is NOT verified
        Chain-->>Server: Reverts transaction (Error: Identity not verified)
        Server-->>Client: Returns decoded error
        Client-->>Investor: Shows compliance error alert ⚠️
    end
```

---

## 📃 License
This project is open-source and is licensed under the terms of the **Apache 2.0** License.    
[License](./LICENSE)
---
<div align="center">
  <sub>Developed as a Master's Thesis to obtain the Master's degree in Blockchain Engineering and Development. 2026.</sub>
</div>
