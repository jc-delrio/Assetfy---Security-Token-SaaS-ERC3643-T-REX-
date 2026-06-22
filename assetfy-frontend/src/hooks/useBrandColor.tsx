// Hook de color de marca
// Sincroniza el color corporativo de la empresa con el tema global de la aplicación
import { useEffect } from "react";

/**
 * @notice Aplica el color corporativo de la empresa a las variables CSS globales del tema.
 * Al sobreescribir `--primary` y `--ring` en el root, todos los componentes que usan
 * estos tokens (botones, focus, ring, links, etc.) heredan el color de marca.
 * @param color Color corporativo de la empresa; si no se indica, se usa el primario por defecto de App.css.
 */
export function useBrandColor(color?: string | null) {
    useEffect(() => {
        const root = document.documentElement;
        const vars = ["--primary", "--ring", "--sidebar-primary", "--sidebar-ring"];

        if (color) {
            for (const v of vars) root.style.setProperty(v, color);
        } else {
            for (const v of vars) root.style.removeProperty(v);
        }

        return () => {
            for (const v of vars) root.style.removeProperty(v);
        };
    }, [color]);
}
