import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2 } from "lucide-react";
import { signOut } from "@/services/supabase.service";
import { useNavigate } from "react-router-dom";
import { useUser } from "@/hooks/useUser";

export default function LogoutForm() {
    const navigate = useNavigate();
    const { role, company } = useUser();
    const [loading, setLoading] = useState(false);

    const handleLogout = async () => {
        setLoading(true);
        const redirectTo = role === "investor" && company?.portal
            ? `/company/${company.portal}/login`
            : "/";
        await signOut();
        window.location.href = redirectTo;
    };

    return (
        <div className="flex gap-2">
            <Button onClick={handleLogout} variant={"outline"} disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : <LogOut />}
                Cerrar sesión
            </Button>
        </div>
    )
}