
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Image, Settings, LogOut } from "lucide-react";

export default function DashboardSidebar() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
        window.location.reload();
    };

    const navItems = [
        { name: "Overview", path: "/dashboard", icon: <LayoutDashboard size={20} />, end: true },
        { name: "Menu", path: "/dashboard/menu", icon: <UtensilsCrossed size={20} /> },
        { name: "Orders", path: "/dashboard/orders", icon: <ClipboardList size={20} /> },
        { name: "Photos", path: "/dashboard/photos", icon: <Image size={20} /> },
        { name: "Settings", path: "/dashboard/settings", icon: <Settings size={20} /> },
    ];

    return (
        <div className="fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-slate-200 flex flex-col z-10">

            <div className="h-20 flex items-center px-8 border-b border-slate-100">
                <h1 className="text-2xl font-extrabold tracking-tight text-[#0F4C5C]">
                    Delivr<span className="text-[#3ECF8E]">o</span>
                    <span className="text-xs font-normal text-slate-400 ml-1">Partner</span>
                </h1>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        end={item.end}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium
              ${isActive
                                ? "bg-[#0F4C5C] text-white shadow-lg shadow-[#0F4C5C]/20"
                                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                            }`
                        }
                    >
                        {item.icon}
                        {item.name}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-100 space-y-3">
                {/* OWNER PROFILE SNIPPET */}
                {user && (
                    <div className="flex items-center gap-3 px-2 py-2 mb-2">
                        <div className="w-10 h-10 rounded-full border border-slate-200 overflow-hidden shrink-0 bg-slate-100">
                            {user.photo ? (
                                <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center font-bold text-slate-500 text-sm">
                                    {user.name ? user.name.charAt(0).toUpperCase() : 'O'}
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col overflow-hidden">
                            <span className="text-sm font-bold text-slate-700 truncate">{user.name || 'Owner'}</span>
                            <span className="text-xs text-slate-400 capitalize truncate">{user.role || 'Member'}</span>
                        </div>
                    </div>
                )}

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 w-full rounded-xl 
          text-red-500 hover:bg-red-50 transition-all font-medium"
                >
                    <LogOut size={20} />
                    Logout
                </button>
            </div>
        </div>
    );
}
