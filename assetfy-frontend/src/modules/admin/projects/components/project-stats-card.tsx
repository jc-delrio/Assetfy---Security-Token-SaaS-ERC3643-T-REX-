import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

type ProjectStatsCardProps = {
    title: string;
    value: string;
};

const ProjectStatsCard: React.FC<ProjectStatsCardProps> = ({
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

export default ProjectStatsCard;