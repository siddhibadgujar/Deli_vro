import API_BASE_URL from '../../config';
import { useEffect, useState } from "react";
import { ShoppingBag, Utensils, ListChecks, Power, DollarSign, Image as ImageIcon, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import Popup from "../../components/Popup";

export default function Overview() {
    const [stats, setStats] = useState({
        categories: 0,
        products: 0,
        activeProducts: 0,
        orders: 0,
        revenue: 0
    });
    const [restaurant, setRestaurant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [popup, setPopup] = useState(null);

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Fetch Menu Data
            const menuRes = await fetch(`${API_BASE_URL}/api/menu/categories`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const menuData = await menuRes.json();

            // Fetch Products Data to calculate totals
            const productsRes = await fetch(`${API_BASE_URL}/api/menu/products`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const productsData = await productsRes.json();

            // Fetch Restaurant Data (for status)
            const restRes = await fetch(`${API_BASE_URL}/api/restaurants/my`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const restData = await restRes.json();

            // Fetch Orders (for count & revenue)
            const ordersRes = await fetch(`${API_BASE_URL}/api/orders`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const ordersData = await ordersRes.json();

            // Calculate Stats
            const totalRevenue = ordersData.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

            setRestaurant(restData);
            setStats({
                categories: menuData.length,
                products: productsData.length,
                activeProducts: productsData.filter(p => p.isAvailable).length,
                orders: ordersData.length,
                revenue: totalRevenue
            });

        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleStatus = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/restaurants/status`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();

            if (res.ok) {
                setRestaurant(prev => ({ ...prev, isOpen: data.isOpen }));
                setPopup({ type: "success", message: `Restaurant is now ${data.isOpen ? "OPEN" : "CLOSED"}` });
            }
        } catch (error) {
            setPopup({ type: "error", message: "Failed to update status" });
        }
    };

    if (loading) return <div className="p-10 text-center text-slate-500">Loading overview...</div>;

    const MetricCard = ({ title, value, icon: Icon, color, subtext }) => (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
                <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
                <h3 className="text-3xl font-bold text-slate-800">{value}</h3>
                {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
            </div>
            <div className={`p-4 rounded-xl ${color} text-white`}>
                <Icon size={24} />
            </div>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto pb-20">
            {/* WELCOME HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-[#0F4C5C] text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-2xl font-bold mb-2">Welcome back, {restaurant?.name}!</h1>
                    <p className="text-white/80">Here's what's happening in your restaurant today.</p>
                </div>

                <div className="flex items-center gap-4 relative z-10 bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20">
                    <span className="text-sm font-medium px-2">Accepting Orders</span>
                    <button
                        onClick={toggleStatus}
                        className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 relative ${restaurant?.isOpen ? "bg-green-400" : "bg-slate-400"}`}
                    >
                        <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-300 ${restaurant?.isOpen ? "translate-x-5" : "translate-x-0"}`} />
                    </button>
                </div>

                {/* Decorative circles */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl pointer-events-none"></div>
            </div>

            {/* METRICS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <MetricCard title="Total Orders" value={stats.orders} icon={ShoppingBag} color="bg-blue-500" />
                <MetricCard title="Total Revenue" value={`₹${stats.revenue}`} icon={DollarSign} color="bg-green-500" />
                <MetricCard title="Menu Items" value={stats.products} icon={Utensils} color="bg-orange-500" subtext={`${stats.activeProducts} Active`} />
                <MetricCard title="Categories" value={stats.categories} icon={ListChecks} color="bg-purple-500" />
            </div>

            {/* QUICK ACTIONS */}
            <h2 className="text-lg font-bold text-slate-800 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link to="/dashboard/menu" className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition group">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition">
                        <Plus size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-700">Add Item</h3>
                        <p className="text-sm text-slate-400">Update your menu</p>
                    </div>
                </Link>

                <Link to="/dashboard/photos" className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition group">
                    <div className="p-3 bg-pink-50 text-pink-600 rounded-xl group-hover:bg-pink-600 group-hover:text-white transition">
                        <ImageIcon size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-700">Upload Photos</h3>
                        <p className="text-sm text-slate-400">Showcase your dishes</p>
                    </div>
                </Link>

                <Link to="/dashboard/settings" className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition group">
                    <div className="p-3 bg-slate-50 text-slate-600 rounded-xl group-hover:bg-slate-800 group-hover:text-white transition">
                        <Power size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-700">Settings</h3>
                        <p className="text-sm text-slate-400">Manage account</p>
                    </div>
                </Link>
            </div>

            {popup && <Popup type={popup.type} message={popup.message} onClose={() => setPopup(null)} />}
        </div>
    );
}
