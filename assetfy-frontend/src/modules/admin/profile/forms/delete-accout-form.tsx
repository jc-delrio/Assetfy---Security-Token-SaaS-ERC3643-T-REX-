import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { AlertTriangle } from "lucide-react";

export default function DeleteAccountForm() {
    return (
        <form>
            <FieldGroup className="grid grid-cols-12 gap-6">
                <Field className="col-span-12">
                    <div className="flex justify-end">
                        <Button type="submit" variant={"destructive"}>
                            <AlertTriangle />
                            Eliminar mi cuenta
                        </Button>
                    </div>
                </Field>
            </FieldGroup>
        </form>
    )
}
