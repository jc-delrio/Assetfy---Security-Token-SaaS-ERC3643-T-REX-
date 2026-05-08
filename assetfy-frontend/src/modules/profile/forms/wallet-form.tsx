import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SquareArrowUpRight } from "lucide-react";
import { useUser } from "@/hooks/useUser";

export default function WalletForm() {
    const { role, company, investor } = useUser();

    const walletAddress = role === "investor"
        ? investor?.address ?? ""
        : company?.wallet ?? "";

    return (
        <form>
            <FieldGroup className="grid grid-cols-12 gap-6">
                <Field className="col-span-12">
                    <FieldLabel htmlFor="wallet">Wallet</FieldLabel>
                    <Input
                        id="wallet"
                        type="text"
                        disabled
                        value={walletAddress}
                        className="bg-background"
                    />
                </Field>

                <Field className="col-span-12">
                    <div className="flex justify-end">
                        <a href={`https://sepolia.etherscan.io/address/${walletAddress}`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Button type="button" variant={"outline"} disabled={!walletAddress}>
                                <SquareArrowUpRight />
                                Verificar en etherscan
                            </Button>
                        </a>
                    </div>
                </Field>
            </FieldGroup>
        </form>
    )
}
