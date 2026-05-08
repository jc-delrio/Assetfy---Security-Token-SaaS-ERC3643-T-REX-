import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SquareArrowUpRight } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import type { Wallet } from "../types/wallet";
import { useState, useEffect } from "react";

export default function WalletForm() {
    const { company } = useAuth();

    const [walletData, setWalletData] = useState<Wallet>({
        wallet: "",
    });

    useEffect(() => {
        if (!company) return;
        setWalletData({
            wallet: company.wallet ?? "",
        });
    }, [company]);

    return (
        <form>
            <FieldGroup className="grid grid-cols-12 gap-6">
                <Field className="col-span-12">
                    <FieldLabel htmlFor="wallet">Wallet</FieldLabel>
                    <Input
                        id="wallet"
                        type="text"
                        disabled
                        value={walletData.wallet}
                        className="bg-background"
                    />
                </Field>

                <Field className="col-span-12">
                    <div className="flex justify-end">
                        <a href={`https://sepolia.etherscan.io/address/${walletData.wallet}`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Button type="button" variant={"outline"} disabled={!walletData.wallet}>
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
