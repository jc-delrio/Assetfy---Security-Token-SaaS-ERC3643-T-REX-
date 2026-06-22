// Servicio de Distribuciones
// Llamadas al backend para repartir beneficios y gestionar su cobro/recuperación
// (gasless, patrocinado por el Paymaster).
const API_URL = import.meta.env.VITE_API_URL;

/** @notice Crea un reparto de beneficios entre los inversores indicados de un activo. */
export const addDistribution = async (companyId: string, tokenAddress: string, investors: string[], distributions: string[]) => {
    try {
        const response = await fetch(`${API_URL}/api/distribution/add`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyId, tokenAddress, investors, distributions })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Distribution added successfully:", data);
        return { result: data };

    } catch (error) {
        console.error("Error adding distribution:", error);
        return { result: null };
    }
}

/** @notice Cobra (retira) los beneficios pendientes del inversor para un activo concreto. */
export const withdrawDistribution = async (userId: string, token: string) => {
    try {
        const response = await fetch(`${API_URL}/api/distribution/withdraw`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, tokenAddress: token })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Distribution withdrawn successfully:", data);
        return { result: data };

    } catch (error) {
        console.error("Error withdrawing distribution:", error);
        return { result: null };
    }
}

/** @notice Cobra los beneficios pendientes del inversor en varios activos a la vez. */
export const withdrawMultipleDistributions = async (userId: string, tokens: string[]) => {
    try {
        const response = await fetch(`${API_URL}/api/distribution/withdrawMultiple`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, tokenAddresses: tokens })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Distribution withdrawn successfully:", data);
        return { result: data };

    } catch (error) {
        console.error("Error withdrawing distribution:", error);
        return { result: null };
    }
}

/** @notice Recupera para la empresa los fondos de beneficios caducados (no reclamados). */
export const reclaimExpiredFunds = async (companyId: string) => {
    try {
        const response = await fetch(`${API_URL}/api/distribution/reclaimExpiredFunds`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyId })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Distribution reclaimed successfully:", data);
        return { result: data };

    } catch (error) {
        console.error("Error reclaiming distribution:", error);
        return { result: null };
    }
}

/** @notice Pausa el contrato de distribución de la empresa. */
export const pauseDistribution = async (companyId: string) => {
    try {
        const response = await fetch(`${API_URL}/api/distribution/pause`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyId })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Distribution paused successfully:", data);
        return { result: data };

    } catch (error) {
        console.error("Error pausing distribution:", error);
        return { result: null };
    }
}

/** @notice Reanuda el contrato de distribución de la empresa. */
export const unpauseDistribution = async (companyId: string) => {
    try {
        const response = await fetch(`${API_URL}/api/distribution/unpause`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyId })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Error del servidor: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        console.log("Distribution unpaused successfully:", data);
        return { result: data };

    } catch (error) {
        console.error("Error unpausing distribution:", error);
        return { result: null };
    }
}