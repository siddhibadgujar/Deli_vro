
import { NavLink } from "react-router-dom";
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Image, Settings } from "lucide-react";

export default function DashboardMobileNav() {
    const navItems = [
        { name: "Overview", path: "/dashboard", icon: <LayoutDashboard size={20} />, end: true },
        { name: "Menu", path: "/dashboard/menu", icon: <UtensilsCrossed size={20} /> },
        { name: "Orders", path: "/dashboard/orders", icon: <ClipboardList size={20} /> },
        { name: "Photos", path: "/dashboard/photos", icon: <Image size={20} /> },
        { name: "Settings", path: "/dashboard/settings", icon: <Settings size={20} /> },
    ];

    return (
        <div className="bg-white border-t border-slate-200 flex justify-around items-center px-2 py-3 pb-safe z-20">
            {navItems.map((item) => (
                <NavLink
                    key={item.name}
                    to={item.path}
                    end={item.end}
                    className={({ isActive }) =>
                        `flex flex-col items-center gap-1 p-2 rounded-lg transition-all
            ${isActive ? "text-[#0F4C5C]" : "text-slate-400"}`
                    }
                >
                    {item.icon}
                    <span className="text-[10px] font-medium">{item.name}</span>
                </NavLink>
            ))}
        </div>
    );
}
