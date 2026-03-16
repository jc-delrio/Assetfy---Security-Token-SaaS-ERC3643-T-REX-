import { CircleUser, Menu, Store, ToyBrick, Users, WalletCards } from "lucide-react";
import type { ReactNode } from "react";
import NavItem from "@/components/navigation/nav-item";
import { Button } from "@/components/ui/button";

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
            <div className="w-full h-18 flex justify-center bg-background border-b">
                <div className="w-full max-w-7xl flex items-center justify-between px-4">
                    <img src="/images/assetfy-logo.svg" alt="assetfy-logo" />

                    <div className="md:flex hidden items-center gap-2">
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

                    <div className="md:flex hidden items-center gap-8">
                        <div className="flex items-center gap-2">
                            <NavItem
                                label="Mi cuenta"
                                icon={CircleUser}
                                to="/profile"
                            />
                        </div>
                    </div>

                    <Button variant={"outline"} size={"icon-xl"} className="md:hidden flex">
                        <Menu />
                    </Button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex justify-center overflow-auto">
                <div className="w-full max-w-7xl pt-6 px-4">
                    {children}
                </div>
            </div>
        </div>
    );
}

export default DashboardLayout;