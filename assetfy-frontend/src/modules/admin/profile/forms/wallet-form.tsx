import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SquareArrowUpRight } from "lucide-react";

export default function WalletForm() {
    return (
        <form>
            <FieldGroup className="grid grid-cols-12 gap-6">
                <Field className="col-span-12">
                    <FieldLabel htmlFor="wallet">Wallet</FieldLabel>
                    <Input
                        id="wallet"
                        type="text"
                        disabled
                        placeholder="0xA23b...12d5"
                        className="bg-background"
                    />
                </Field>

                <Field className="col-span-12">
                    <div className="flex justify-end">
                        <Button type="submit" variant={"outline"}>
                            <SquareArrowUpRight />
                            Verificar en etherscan
                        </Button>
                    </div>
                </Field>
            </FieldGroup>
        </form>
    )
}
