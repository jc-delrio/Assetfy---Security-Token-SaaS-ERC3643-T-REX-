import type { LucideIcon } from "lucide-react";
import { NavLink } from "react-router-dom";
import type { FC } from "react";

interface NavItemProps {
    label: string;
    icon: LucideIcon;
    to: string;
}

const NavItem: FC<NavItemProps> = ({ label, icon: Icon, to }) => {
    return (
        <NavLink
            to={to}
            className={({ isActive }: { isActive: boolean; isPending: boolean }) =>
                `flex items-center gap-2 px-4 py-3 rounded-md text-neutral-500 hover:bg-neutral-100 transition ${
                    isActive ? "bg-primary/15 text-primary rounded-md hover:bg-primary/15" : ""
                }`
            }
        >
            <Icon size={20} />
            <span>{label}</span>
        </NavLink>
    );
};

export default NavItem;