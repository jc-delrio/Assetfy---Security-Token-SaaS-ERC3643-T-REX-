// Servicio STO
// Llamadas al backend para registro (empresa/activo/inversor) y operaciones de financiación
// (start/pause/complete/cancel/end/invest) sobre los contratos en blockchain.
const API_URL = import.meta.env.VITE_API_URL;

// *** Company Register ***
/** @notice Registra una empresa en el backend (despliega wallet, identidad y contrato STO). */
export const registerCompany = async (companyData: any, logo?: File | null) => {
    try {
        const formData = new FormData();
        formData.append("companyData", JSON.stringify(companyData));
        if (logo) formData.append("logo", logo);

        const response = await fetch(`${API_URL}/api/companies/register`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const dataCompany = await response.json();
        if (!dataCompany.success) throw new Error(dataCompany.error);

        return { result: dataCompany };
    } catch (fetchError: any) {
        console.error("Error al registrar la compañia en el backend:", fetchError);
        return { result: null };
    }
}

// *** Asset Register ***
/** @notice Registra un activo en el backend (despliega el token ERC-3643 vía TREX Factory). */
export const registerAsset = async (companyID: string, assetData: any) => {
    try {
        const response = await fetch(`${API_URL}/api/assets/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyID, assetData })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const dataAsset = await response.json();
        if (!dataAsset.success) throw new Error(dataAsset.error);

        console.log("Asset registrado correctamente:", dataAsset);
        return { result: dataAsset };

    } catch (fetchError: any) {
        console.error("Error al registrar el asset en el backend:", fetchError);
        return { result: null };
    }
}

// *** STO Contract ***
/** @notice Inicia una ronda de financiación (precio, supply y límites de inversión) en el contrato STO. */
export const startFinancing = async (companyId: string, tokenAddress: string, amount: number, price: number, supply: number, minInvestment: number, maxInvestment: number, allowRejects: boolean) => {
    try {
        console.log("Token Address: ", tokenAddress, "Amount: ", amount, "Price: ", price, "Supply: ", supply, "Min Investment: ", minInvestment, "Max Investment: ", maxInvestment, "Allow Rejects: ", allowRejects);

        const response = await fetch(`${API_URL}/api/sto/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyId, tokenAddress, amount, price, supply, minInvestment, maxInvestment, allowRejects })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Financiación iniciada correctamente:", data);
        return { result: data };
    } catch (error) {
        console.error("Error al iniciar la financiación:", error);
        return { result: null };
    }
}

/** @notice Completa la financiación: acuña los tokens a los inversores y transfiere los fondos a la empresa. */
export const completeFinancing = async (companyId: string, tokenAddress: string) => {
    try {
        const response = await fetch(`${API_URL}/api/sto/complete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyId, tokenAddress })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Financiación completada correctamente:", data);
        return { result: data };
    } catch (error) {
        console.error("Error al completar la financiación:", error);
        return { result: null };
    }
}

/** @notice Cancela la financiación y reembolsa a los inversores. */
export const cancelFinancing = async (companyId: string, tokenAddress: string) => {
    try {
        const response = await fetch(`${API_URL}/api/sto/cancel`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyId, tokenAddress })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Financiación cancelada correctamente:", data);
        return { result: data };
    } catch (error) {
        console.error("Error al cancelar la financiación:", error);
        return { result: null };
    }
}

/** @notice Finaliza la financiación, impidiendo futuras rondas para ese activo. */
export const endFinancing = async (companyId: string, tokenAddress: string) => {
    try {
        const response = await fetch(`${API_URL}/api/sto/end`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyId, tokenAddress })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Financiación finalizada correctamente:", data);
        return { result: data };
    } catch (error) {
        console.error("Error al finalizar la financiación:", error);
        return { result: null };
    }
}

/** @notice Pausa temporalmente la financiación (impide nuevas inversiones). */
export const pauseFinancing = async (companyId: string, tokenAddress: string) => {
    try {
        const response = await fetch(`${API_URL}/api/sto/pause`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyId, tokenAddress })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Financiación pausada correctamente:", data);
        return { result: data };
    } catch (error) {
        console.error("Error al pausar la financiación:", error);
        return { result: null };
    }
}

/** @notice Reanuda una financiación previamente pausada. */
export const unpauseFinancing = async (companyId: string, tokenAddress: string) => {
    try {
        const response = await fetch(`${API_URL}/api/sto/unpause`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyId, tokenAddress })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Financiación reanudada correctamente:", data);
        return { result: data };
    } catch (error) {
        console.error("Error al reanudar la financiación:", error);
        return { result: null };
    }
}

/** @notice Ejecuta una inversión del inversor en una financiación (verifica identidad y permisos en el backend). */
export const invest = async (companyId: string, userId: string, tokenAddress: string, amount: number, price: number) => {
    try {
        const response = await fetch(`${API_URL}/api/sto/invest`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                companyId,
                userId,
                tokenAddress,
                amount,
                price
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Inversión realizada correctamente:", data);
        return { result: data };
    } catch (error) {
        console.error("Error al realizar la inversión:", error);
        return { result: null };
    }
}

// *** Investor Account Update ***
/** @notice Actualiza el nombre y apellidos del inversor a través del backend. */
export const updateInvestorAccount = async (investorId: string, first_name: string, last_name: string) => {
    const response = await fetch(`${API_URL}/api/investor/account`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ investorId, first_name, last_name })
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Error del servidor: ${response.status}`);
    }

    const data = await response.json();
    if (!data.success) throw new Error(data.error);

    return data;
}

// *** Investor Register ***
/** @notice Registra un inversor en el backend (despliega wallet e identidad con claim KYC). */
export const registerInvestor = async (investorData: any) => {
    try {
        const response = await fetch(`${API_URL}/api/investor/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ investorData })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const dataInvestor = await response.json();
        if (!dataInvestor.success) throw new Error(dataInvestor.error);

        console.log("Inversor registrado correctamente:", dataInvestor);

    } catch (fetchError: any) {
        console.error("Error al registrar al inversor en el backend:", fetchError);
        alert("Error al registrar al inversor en el backend");
    }
}

// *** Investor Investments ***
/** @notice Inversión de un inversor con los datos básicos del activo asociado. */
export type InvestorInvestment = {
    id: string;
    financing_id: string;
    amount: number;
    price: number;
    created_at: string;
    asset: {
        name: string;
        symbol: string;
    };
};

/** @notice Obtiene del backend las inversiones de un inversor con el nombre/símbolo del activo. */
export const getInvestorInvestments = async (investorId: string): Promise<InvestorInvestment[]> => {
    const response = await fetch(`${API_URL}/api/investor/investments?investorId=${investorId}`);

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al obtener inversiones del inversor");
    }

    const data = await response.json();
    return data.investments as InvestorInvestment[];
}

// *** Investor Stats ***
export type InvestorStats = Record<string, { totalInvested: number; investmentCount: number }>;

export type InvestorStatsResponse = {
    stats: InvestorStats;
    totalTokensMinted: number;
    totalDistributions: number;
};

/** @notice Obtiene del backend las estadísticas de inversores de la empresa (invertido, tokens y beneficios). */
export const getInvestorStats = async (companyId: string): Promise<InvestorStatsResponse> => {
    const response = await fetch(`${API_URL}/api/investor/stats?companyId=${companyId}`);

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al obtener stats de inversores");
    }

    const data = await response.json();
    return { stats: data.stats as InvestorStats, totalTokensMinted: data.totalTokensMinted as number, totalDistributions: data.totalDistributions as number };
}