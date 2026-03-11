import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

type InvestorStatsCardProps = {
    title: string;
    value: string;
};

const InvestorStatsCard: React.FC<InvestorStatsCardProps> = ({
    title = '',
    value = ''
}) => {
    return (
        <Card>
            <CardHeader>
                <CardDescription>{title}</CardDescription>
                <CardTitle className="text-2xl">{value}</CardTitle>
            </CardHeader>
        </Card>
    )
}

export default InvestorStatsCard;