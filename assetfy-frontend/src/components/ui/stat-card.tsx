import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

type StatCardProps = {
    title: string;
    value: string;
};

const StatCard: React.FC<StatCardProps> = ({
    title = '',
    value = ''
}) => {
    return (
        <Card className="h-full">
            <CardHeader className="gap-3">
                <CardDescription>{title}</CardDescription>
                <CardTitle className="text-2xl">{value}</CardTitle>
            </CardHeader>
        </Card>
    )
}

export default StatCard;