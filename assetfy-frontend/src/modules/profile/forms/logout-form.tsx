import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export default function LogoutForm() {
    return (
        <div className="flex gap-2">
            <Button variant={'outline'}>
                <LogOut />
                Cerrar sesión
            </Button>
        </div>
    )
}
