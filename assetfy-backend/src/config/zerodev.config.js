// Configuración ZeroDev
// Se usa ZeroDev como servicio para EIP-7701 (Smart Contract Account)

import { http, createPublicClient } from "viem"
import { sepolia } from "viem/chains";

export const CONFIG = {
    PROJECT_ID: process.env.ZERODEV_PROJECT_ID,
    CHAIN: sepolia,
    CHAIN_ID: sepolia.id,
    BUNDLER_RPC: `https://rpc.zerodev.app/api/v3/${process.env.ZERODEV_PROJECT_ID}/chain/${sepolia.id}`,
    PAYMASTER_RPC: `https://rpc.zerodev.app/api/v3/${process.env.ZERODEV_PROJECT_ID}/chain/${sepolia.id}`,
};

export const publicClient = createPublicClient({
    chain: sepolia,
    transport: http(CONFIG.BUNDLER_RPC),
});
