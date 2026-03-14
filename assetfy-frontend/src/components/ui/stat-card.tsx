import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";

type StatCardProps = {
    title: string;
    value: string;
};

const StatCard: React.FC<StatCardProps> = ({
    title = '',
    value = ''
}) => {
    return (
        <AnimatePresence mode="wait">
            <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
            >
                <Card className="h-full">
                    <CardHeader className="gap-3">
                        <CardDescription>{title}</CardDescription>
                        <CardTitle className="text-2xl">{value}</CardTitle>
                    </CardHeader>
                </Card>
            </motion.div>
        </AnimatePresence>
    )
}

export default StatCard;