import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { TabsContent } from "@/components/ui/tabs";
import AccountForm from "../../forms/account-form";
import DeleteAccountForm from "../../forms/delete-accout-form";

export default function Account() {
    return (
        <TabsContent value="account" className="flex flex-col gap-4">
            <Card className="grid grid-cols-12">
                <CardHeader className="md:col-span-5 col-span-12 flex flex-col">
                    <CardTitle>
                        Cuenta
                    </CardTitle>
                    <CardDescription>
                        Completa la información personal para acceder a tu cuenta
                    </CardDescription>
                </CardHeader>
                <CardContent className="md:col-span-7 col-span-12 flex flex-col gap-4">
                    <AccountForm />
                </CardContent>
            </Card>

            <Card className="grid grid-cols-12">
                <CardHeader className="md:col-span-5 col-span-12 flex flex-col">
                    <CardTitle>
                        Eliminar cuenta
                    </CardTitle>
                    <CardDescription>
                        ¡Cuidado! Elimina tu cuenta y todos los datos relacionados
                    </CardDescription>
                </CardHeader>
                <CardContent className="md:col-span-7 col-span-12 flex flex-col gap-4">
                    <DeleteAccountForm />
                </CardContent>
            </Card>
        </TabsContent>
    )
}
