import type { ReactNode } from "react";

interface AuthLayoutProps {
    children: ReactNode;
}

function AuthLayout({ children }: AuthLayoutProps) {
    return (
        <div className="grid min-h-screen lg:grid-cols-2">
            <div className="flex flex-col gap-4 p-6 md:p-10">
                <div className="flex justify-center gap-2 md:justify-start">
                    <a href="#" className="flex items-center gap-2 font-medium">
                        <img src="./public/images/assetfy-logo.svg" alt="Assetfy Logo" />
                    </a>
                </div>
                <div className="flex flex-1 items-center justify-center">
                    <div className="w-full max-w-sm">
                        {children}
                    </div>
                </div>
            </div>

            <div className="relative hidden lg:block bg-linear-to-br from-primary/40 to-primary/10 overflow-hidden" />
        </div>
    );
}

export default AuthLayout;