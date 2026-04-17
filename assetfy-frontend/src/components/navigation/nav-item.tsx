import type { LucideIcon } from "lucide-react";
import { NavLink } from "react-router-dom";
import type { FC } from "react";

interface NavItemProps {
    label: string;
    icon: LucideIcon;
    to: string;
    color?: string;
}

const NavItem: FC<NavItemProps> = ({ label, icon: Icon, to, color }) => {
    return (
      <NavLink
        to={to}
        className={({ isActive }) =>
          `flex items-center gap-2 px-4 py-3 rounded-md text-neutral-500 hover:bg-neutral-100 transition ${
            isActive ? "rounded-md" : ""
          }`
        }
        style={({ isActive }) =>
          isActive
            ? color
              ? {
                  backgroundColor: `${color}26`, // 15% opacity
                  color: color,
                }
              : undefined
            : undefined
        }
      >
        <Icon size={20} />
        <span>{label}</span>
      </NavLink>
    );
  };

export default NavItem;