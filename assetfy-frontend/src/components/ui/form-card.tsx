import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type SectionCardProps = {
    headerBefore?: React.ReactNode;
    title: string;
    description?: string;
    headerChildren?: React.ReactNode;
    children: React.ReactNode;
    animationKey?: string;
    className?: string;
};

export default function FormCard({ headerBefore, title, description, headerChildren, children, animationKey, className }: SectionCardProps) {
    return (
        <Card className={cn("grid grid-cols-12", className)}>
            <CardHeader className="md:col-span-5 col-span-12 flex flex-col">
                {headerBefore}
                <CardTitle>
                    {title}
                </CardTitle>
                {description && <CardDescription>{description}</CardDescription>}
                {headerChildren}
            </CardHeader>
            <CardContent className="md:col-span-7 col-span-12 flex flex-col gap-4">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={animationKey ?? undefined}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>
            </CardContent>
        </Card>
    )
}
