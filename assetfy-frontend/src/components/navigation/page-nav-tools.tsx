import type { ReactNode } from "react";

interface PageNavToolsProps {
    children?: ReactNode;
    title: string;
    description: string;
}

function PageNavTools({ children, title, description }: PageNavToolsProps) {
    return (
        <div className="grid grid-cols-12 gap-4">
            <div className="md:col-span-6 col-span-12 flex flex-col">
                <p className="font-medium">{title}</p>
                <p className="text-sm text-neutral-500">{description}</p>
            </div>

            <div className="md:col-span-6 col-span-12 flex md:flex-row flex-col md:items-center items-start justify-end gap-2">
                {children}
            </div>
        </div>
    );
}

export default PageNavTools;