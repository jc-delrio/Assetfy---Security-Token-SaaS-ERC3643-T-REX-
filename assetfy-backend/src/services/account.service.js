import { createKernelAccount, createKernelAccountClient, createZeroDevPaymasterClient } from "@zerodev/sdk";
import { KernelEIP1193Provider } from "@zerodev/sdk/providers";
import { getEntryPoint, KERNEL_V3_1 } from "@zerodev/sdk/constants";
import { signerToEcdsaValidator } from "@zerodev/ecdsa-validator";
import { CONFIG } from "../config/zerodev.config.js";
import { http, createPublicClient } from "viem";
import { privateKeyToAccount, generatePrivateKey } from "viem/accounts";
import { ethers } from "ethers";

export async function generateNewKey() {
  return generatePrivateKey();
}

/**
 * @notice Obtiene el signer de Ethers de una cuenta ZeroDev
 */
export async function getEthersSigner(privateKey) {
  try {
    const entryPoint = getEntryPoint("0.7");
    const kernelVersion = KERNEL_V3_1;

    const signer = privateKeyToAccount(privateKey);

    const publicClient = createPublicClient({
      chain: CONFIG.CHAIN,
      transport: http(CONFIG.BUNDLER_RPC),
    });

    const ecdsaValidator = await signerToEcdsaValidator(publicClient, {
      signer,
      entryPoint,
      kernelVersion
    });

    const account = await createKernelAccount(publicClient, {
      plugins: { sudo: ecdsaValidator },
      entryPoint,
      kernelVersion
    });

    const paymasterClient = createZeroDevPaymasterClient({
      chain: CONFIG.CHAIN,
      transport: http(CONFIG.PAYMASTER_RPC)
    });

    const kernelClient = createKernelAccountClient({
      account,
      chain: CONFIG.CHAIN,
      bundlerTransport: http(CONFIG.BUNDLER_RPC),
      paymaster: {
        getPaymasterData: (userOp) => {
          return paymasterClient.sponsorUserOperation({
            userOperation: userOp,
          });
        },
      },
    });

    // Creamos el provider para Ethers
    const kernelProvider = new KernelEIP1193Provider(kernelClient);

    // Envolvemos en un BrowserProvider de Ethers (v6)
    const ethersProvider = new ethers.BrowserProvider(kernelProvider, CONFIG.CHAIN_ID);

    // Retornamos el signer de Ethers
    return await ethersProvider.getSigner();
  } catch (error) {
    console.error("Error al crear el signer:", error);
    throw error;
  }
}