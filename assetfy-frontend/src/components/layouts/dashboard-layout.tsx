import { useState } from "react";
import { CircleUser, Menu, ToyBrick, Users, WalletCards, X } from "lucide-react";
import type { ReactNode } from "react";
import NavItem from "@/components/navigation/nav-item";
import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/useUser";
import { motion, AnimatePresence } from "framer-motion";
import { Image } from "lucide-react";

interface DashboardLayoutProps {
    children: ReactNode;
}

function DashboardLayout({ children }: DashboardLayoutProps) {
    const { role, company } = useUser();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navItems = [
        { label: "Proyectos", icon: ToyBrick, to: "/projects", roles: ["company", "investor"] },
        { label: "Inversores", icon: Users, to: "/investors", roles: ["company"] },
        { label: "Portfolio", icon: WalletCards, to: "/portfolio", roles: ["investor"] },
    ];

    const filteredNavItems = navItems.filter((item) => (role ? item.roles.includes(role) : false));

    return (
        <div className="w-full h-screen flex flex-col bg-neutral-100">

            {/* Topbar */}
            <div className="w-full h-18 flex justify-center bg-background border-b relative z-50">
                <div className="w-full max-w-7xl flex items-center justify-between px-4">
                    <div className="w-12 h-12">
                        <a href="/projects" className="flex items-start gap-2 font-medium">
                            {company?.logo ? <img src={company.logo} className="object-cover" alt="Company Logo" /> : <Image size={40} className="text-gray-200" />}
                        </a>
                    </div>

                    <div className="md:flex hidden items-center gap-2">
                        {filteredNavItems.map(item => (
                            <NavItem
                                key={item.label}
                                label={item.label}
                                icon={item.icon}
                                to={item.to}
                                color={company?.color}
                            />
                        ))}
                    </div>

                    <div className="md:flex hidden items-center gap-8">
                        <div className="flex items-center gap-2">
                            <NavItem
                                label="Mi cuenta"
                                icon={CircleUser}
                                to="/profile"
                                color={company?.color}
                            />
                        </div>
                    </div>

                    <Button
                        variant={"outline"}
                        size={"icon-xl"}
                        className="md:hidden flex"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X /> : <Menu />}
                    </Button>
                </div>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.15 }}
                        className="md:hidden absolute top-18 left-0 right-0 z-40 bg-background border-b shadow-sm"
                    >
                        <div className="flex flex-col p-2 gap-1">
                            {filteredNavItems.map(item => (
                                <div key={item.label} onClick={() => setMobileMenuOpen(false)}>
                                    <NavItem
                                        label={item.label}
                                        icon={item.icon}
                                        to={item.to}
                                        color={company?.color}
                                    />
                                </div>
                            ))}
                            <div onClick={() => setMobileMenuOpen(false)}>
                                <NavItem
                                    label="Mi cuenta"
                                    icon={CircleUser}
                                    to="/profile"
                                    color={company?.color}
                                />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Content */}
            <div className="flex-1 flex justify-center overflow-auto">
                <div className="w-full max-w-7xl pt-6 px-4">
                    <AnimatePresence mode="wait">
                        <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.2 }}
                        >
                            {children}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

export default DashboardLayout;