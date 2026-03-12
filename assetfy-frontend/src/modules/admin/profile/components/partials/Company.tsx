import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { TabsContent } from "@/components/ui/tabs";
import CompanyForm from "../../forms/company-form";
import WalletForm from "../../forms/wallet-form";

export default function Company() {
    return (
        <TabsContent value="company" className="flex flex-col gap-4">
            <Card className="grid grid-cols-12">
                <CardHeader className="md:col-span-5 col-span-12 flex flex-col">
                    <CardTitle>
                        Perfil de empresa
                    </CardTitle>
                    <CardDescription>
                        Completa la información del perfil de tu empresa
                    </CardDescription>
                </CardHeader>
                <CardContent className="md:col-span-7 col-span-12 flex flex-col gap-4">
                    <CompanyForm />
                </CardContent>
            </Card>

            <Card className="grid grid-cols-12">
                <CardHeader className="md:col-span-5 col-span-12 flex flex-col">
                    <CardTitle>
                        Wallet de empresa
                    </CardTitle>
                    <CardDescription>
                        Accede a la wallet de la empresa y comprueba su seguridad
                    </CardDescription>
                </CardHeader>
                <CardContent className="md:col-span-7 col-span-12 flex flex-col gap-4">
                    <WalletForm />
                </CardContent>
            </Card>
        </TabsContent>
    )
}
