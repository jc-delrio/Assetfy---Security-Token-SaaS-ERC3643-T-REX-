import { CircleUser, Store, ToyBrick, Users, WalletCards } from "lucide-react";
import type { ReactNode } from "react";
import NavItem from "../navigation/nav-item";

interface DashboardLayoutProps {
  children: ReactNode;
}

function DashboardLayout({ children }: DashboardLayoutProps) {
    const role = "investor";

    const navItems = [
        { label: "Proyectos", icon: ToyBrick, to: "/projects", roles: ["admin"] },
        { label: "Inversores", icon: Users, to: "/investors", roles: ["admin"] },
        { label: "Mercado", icon: Store, to: "/primary-market", roles: ["investor"] },
        { label: "Portfolio", icon: WalletCards, to: "/portfolio", roles: ["investor"] },
    ];

    return (
        <div className="w-full h-screen flex flex-col bg-neutral-100">

            {/* Topbar */}
            <div className="w-full h-20 flex justify-center bg-background text-neutral-500">
                <div className="w-full max-w-7xl flex items-center justify-between px-4">
                    <img src="./public/images/assetfy-logo.svg" alt=""/>

                    <div className="flex items-center gap-4">
                        {navItems
                            .filter(item => item.roles.includes(role))
                            .map(item => (
                                <NavItem
                                    key={item.label}
                                    label={item.label}
                                    icon={item.icon}
                                    to={item.to}
                                />
                        ))}
                    </div>

                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-2">
                            <NavItem
                                label="Mi cuenta"
                                icon={CircleUser}
                                to="/mi-cuenta"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex justify-center overflow-auto text-neutral-950">
                <div className="w-full max-w-7xl p-4">
                    {children}
                </div>
            </div>
        </div>
    );
}

export default DashboardLayout;