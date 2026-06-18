import { ethers } from "ethers";

const DISTRIBUTION_ERRORS_ABI = [
    "error ErrorLengthArrays()",
    "error ErrorNothingToWithdraw(address token, address investor)",
    "error ErrorNoExpiredFunds()",
    "error ReclaimTransferFailed()",
    "error WithdrawTransferFailed()"
];

const iface = new ethers.Interface(DISTRIBUTION_ERRORS_ABI);

export const decodeContractDistributionError = (error) => {
    try {
        // ethers v6 error data is usually in error.data or error.error.data
        const data = error.data || (error.error && error.error.data);

        if (data) {
            const decoded = iface.parseError(data);
            if (decoded) {
                return `Contrato Revertido: ${decoded.name} (${decoded.args.join(", ")})`;
            }
        }

        // Fallback for shortMessage or message
        return error.shortMessage || error.message || "Error desconocido en el contrato";
    } catch (e) {
        console.error("Error al decodificar el error del contrato:", e);
        return error.message || "Error de ejecución";
    }
};
