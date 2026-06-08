import { ethers } from "ethers";

const STO_ERRORS_ABI = [
    "error ErrorStatusNotAllowed(uint8 currentStatus)",
    "error ErrorInvalidAmount(uint256 amount)",
    "error ErrorNoTokensInvested()",
    "error ErrorNotInvestor(address token, address claimant)",
    "error ErrorNotEnoughAvailable(uint256 available, uint256 requested)",
    "error ErrorNotEnoughBalance(uint256 balance, uint256 requested)",
    "error ErrorNothingToWithdraw(address token, address company)",
    "error ErrorNothingToRefund(address token, address investor)",
    "error ErrorMinInvestmentZero()",
    "error ErrorMaxInvestmentZero()",
    "error ErrorMinInvestmentGreaterThanMaxInvestment()",
    "error ErrorMaxInvestmentGreaterThanSupply()",
    "error ErrorMinInvestmentNotReached(uint256 amount, uint256 minInvestment)",
    "error ErrorMaxInvestmentExceeded(uint256 amount, uint256 maxInvestment)",
    "error ErrorNotAllowRejects(address token)",
    "error ErrorSupplyZero()",
    "error ErrorPriceZero()"
];

const iface = new ethers.Interface(STO_ERRORS_ABI);

export const decodeContractSTOError = (error) => {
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
