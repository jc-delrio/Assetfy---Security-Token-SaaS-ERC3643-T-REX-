import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Mail } from "lucide-react";

type DistributionInvestorListCardProps = {
    name: string;
    email: string;
    amount: string;
    tokens: string;
};

const DistributionInvestorListCard: React.FC<DistributionInvestorListCardProps> = ({
    name = '',
    email = '',
    amount = '',
    tokens = '',
}) => {
    return (
        <Card>
            <CardHeader className="relative grid grid-cols-12 items-center md:gap-0 gap-4 transition-all">
                <div className="md:col-span-4 col-span-12 flex items-center gap-4">
                    <div>
                        <div className="w-10 h-10 rounded-full bg-neutral-200"></div>
                    </div>

                    <div className="flex flex-col gap-1 truncate">
                        <CardTitle className="truncate">{name}</CardTitle>
                        <CardDescription className="flex items-center gap-1 truncate">
                            <Mail size={16}/>
                            {email}
                        </CardDescription>
                    </div>
                </div>

                <div className="md:col-span-4 col-span-6 flex flex-col gap-1">
                    <CardDescription>Cantidad a recibir</CardDescription>
                    <CardTitle>{amount}</CardTitle>
                </div>

                <div className="md:col-span-4 col-span-6 flex flex-col gap-1">
                    <CardDescription className="">Nº de tokens</CardDescription>
                    <CardTitle>{tokens}</CardTitle>
                </div>
            </CardHeader>
        </Card>
    )
}

export default DistributionInvestorListCard;