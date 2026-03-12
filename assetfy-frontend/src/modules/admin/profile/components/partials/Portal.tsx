import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { TabsContent } from "@/components/ui/tabs";
import PortalForm from "../../forms/portal-form";

export default function Portal() {
    return (
        <TabsContent value="portal">
            <Card className="grid grid-cols-12">
                <CardHeader className="md:col-span-5 col-span-12 flex flex-col">
                    <CardTitle>
                        Portal
                    </CardTitle>
                    <CardDescription>
                        Completa la información para tu portal público
                    </CardDescription>
                    <p className="text-primary text-sm mt-2">Ver previsualización</p>
                </CardHeader>
                <CardContent className="md:col-span-7 col-span-12">
                    <PortalForm />
                </CardContent>
            </Card>
        </TabsContent>
    )
}
