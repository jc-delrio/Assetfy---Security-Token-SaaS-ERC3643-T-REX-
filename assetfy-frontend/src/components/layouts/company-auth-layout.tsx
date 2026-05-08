import { type ReactNode } from "react";
import { Image } from "lucide-react";
import { usePortalCompany } from "@/hooks/usePortalCompany";

interface AuthLayoutProps {
    children: ReactNode;
}

function CompanyAuthLayout({ children }: AuthLayoutProps) {
    const { company, loading } = usePortalCompany();

    if (loading) return (
        <div className="h-screen flex items-center justify-center">
            <div className="animate-pulse text-gray-400 text-sm">Cargando...</div>
        </div>
    );

    return (
        <div className="grid min-h-screen lg:grid-cols-2">
            <div className="flex flex-col gap-4 p-6 md:p-10">
                <div className="flex justify-center gap-2 md:justify-start">
                    <a href={`/company/${company?.portal}`} className="flex items-start gap-2 font-medium">
                        {company?.logo ? <img src={company.logo} className="object-cover" style={{ width: '100px', height: 'auto' }} alt="Company Logo" /> : <Image size={60} className="text-gray-200" />}
                    </a>
                </div>
                <div className="flex flex-1 items-center justify-center">
                    <div className="w-full max-w-sm">
                        {children}
                    </div>
                </div>
            </div>

            <div
                className="relative hidden lg:block overflow-hidden"
                style={{
                    background: `linear-gradient(to bottom right, ${company?.color ?? 'var(--primary)'}40, ${company?.color ?? 'var(--primary)'}1a)`
                }}
            />
        </div>
    );
}

export default CompanyAuthLayout;
