import API_BASE_URL from '../config';
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Package, MapPin, Heart, User } from "lucide-react";
import axios from "axios";
import { io } from "socket.io-client";

export default function UserDashboard() {
    const [activeTab, setActiveTab] = useState("overview");
    const [orders, setOrders] = useState([]);
    const [addresses, setAddresses] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const token = localStorage.getItem("token");

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }
        let socket;
        let cancelled = false;

        const init = async () => {
            try {
                setLoading(true);
                const [userRes, ordersRes] = await Promise.all([
                    axios.get(`${API_BASE_URL}/api/auth/me`, {
                        headers: { Authorization: `Bearer ${token}` }
                    }),
                    axios.get(`${API_BASE_URL}/api/orders/user`, {
                        headers: { Authorization: `Bearer ${token}` }
                    })
                ]);

                if (cancelled) {
                    return;
                }

                const user = userRes.data;
                setAddresses(user.addresses || []);
                setFavorites(user.favorites || []);
                setOrders(ordersRes.data || []);

                socket = io(`${API_BASE_URL}`);
                socket.emit("join_user", user._id);
                socket.on("my_order_status_updated", (updatedOrder) => {
                    setOrders(prev =>
                        prev.map(order => order._id === updatedOrder._id ? updatedOrder : order)
                    );
                });
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        init();

        return () => {
            cancelled = true;
            if (socket) socket.disconnect();
        };
    }, [token, navigate]);

    const getStatusColor = (status) => {
        switch (status) {
            case "Placed": return "bg-blue-100 text-blue-700";
            case "Preparing": return "bg-orange-100 text-orange-700";
            case "Out_for_Delivery": return "bg-purple-100 text-purple-700";
            case "Delivered": return "bg-green-100 text-green-700";
            case "Cancelled": return "bg-red-100 text-red-700";
            default: return "bg-slate-100 text-slate-700";
        }
    };

    const activeOrders = orders.filter(o => !["Delivered", "Cancelled"].includes(o.status));

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
                <h1 className="text-3xl font-bold text-slate-800 mb-8">My Dashboard</h1>

                {/* Tabs */}
                <div className="flex gap-2 mb-8 overflow-x-auto">
                    {["overview", "orders", "addresses", "favorites"].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px - 6 py - 3 rounded - xl font - semibold capitalize transition whitespace - nowrap ${activeTab === tab
                                ? "bg-[#0F4C5C] text-white"
                                : "bg-white text-slate-600 hover:bg-slate-100"
                                } `}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="bg-white rounded-2xl p-8 shadow-sm">
                    {loading ? (
                        <div className="text-center py-12 text-slate-500">Loading...</div>
                    ) : (
                        <>
                            {activeTab === "overview" && (
                                <div>
                                    <h2 className="text-2xl font-bold mb-6">Overview</h2>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="p-6 bg-blue-50 rounded-xl">
                                            <Package className="text-blue-600 mb-2" size={32} />
                                            <p className="text-3xl font-bold text-blue-600">{orders.length}</p>
                                            <p className="text-slate-600">Total Orders</p>
                                        </div>
                                        <div className="p-6 bg-green-50 rounded-xl">
                                            <Package className="text-green-600 mb-2" size={32} />
                                            <p className="text-3xl font-bold text-green-600">{activeOrders.length}</p>
                                            <p className="text-slate-600">Active Orders</p>
                                        </div>
                                        <div className="p-6 bg-purple-50 rounded-xl">
                                            <Heart className="text-purple-600 mb-2" size={32} />
                                            <p className="text-3xl font-bold text-purple-600">{favorites.length}</p>
                                            <p className="text-slate-600">Favorites</p>
                                        </div>
                                    </div>

                                    {/* Recent Orders */}
                                    {orders.length > 0 && (
                                        <div className="mt-8">
                                            <h3 className="text-xl font-bold mb-4">Recent Orders</h3>
                                            <div className="space-y-3">
                                                {orders.slice(0, 3).map(order => (
                                                    <div key={order._id} className="p-4 bg-slate-50 rounded-xl flex justify-between items-center">
                                                        <div>
                                                            <p className="font-semibold">Order #{order._id.slice(-6).toUpperCase()}</p>
                                                            <p className="text-sm text-slate-600">{order.restaurant?.name || "Restaurant"}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className={`px - 3 py - 1 rounded - full text - xs font - semibold ${getStatusColor(order.status)} `}>
                                                                {order.status.replace(/_/g, " ")}
                                                            </p>
                                                            <p className="text-sm text-slate-600 mt-1">₹{order.totalAmount}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === "orders" && (
                                <div>
                                    <h2 className="text-2xl font-bold mb-6">My Orders</h2>
                                    {orders.length === 0 ? (
                                        <p className="text-slate-500">No orders yet. Start ordering from your favorite restaurants!</p>
                                    ) : (
                                        <div className="space-y-4">
                                            {orders.map(order => (
                                                <div key={order._id} className="p-6 bg-slate-50 rounded-xl">
                                                    <div className="flex justify-between items-start mb-4">
                                                        <div>
                                                            <p className="font-bold text-lg">Order #{order._id.slice(-6).toUpperCase()}</p>
                                                            <p className="text-sm text-slate-600">{order.restaurant?.name || "Restaurant"}</p>
                                                            <p className="text-xs text-slate-500 mt-1">
                                                                {new Date(order.createdAt).toLocaleString()}
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className={`px - 3 py - 1 rounded - full text - xs font - semibold ${getStatusColor(order.status)} `}>
                                                                {order.status.replace(/_/g, " ")}
                                                            </p>
                                                            <p className="text-lg font-bold text-[#0F4C5C] mt-2">₹{order.totalAmount}</p>
                                                        </div>
                                                    </div>
                                                    <div className="border-t pt-3">
                                                        <p className="text-sm font-semibold text-slate-700 mb-2">Items:</p>
                                                        {order.items.map((item, idx) => (
                                                            <p key={idx} className="text-sm text-slate-600">
                                                                {item.quantity}x {item.name} - ₹{item.price * item.quantity}
                                                            </p>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === "addresses" && (
                                <div>
                                    <h2 className="text-2xl font-bold mb-6">Saved Addresses</h2>
                                    {addresses.length === 0 ? (
                                        <p className="text-slate-500">No saved addresses yet.</p>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {addresses.map((addr, idx) => (
                                                <div key={idx} className="p-6 bg-slate-50 rounded-xl">
                                                    <div className="flex items-start gap-3">
                                                        <MapPin className="text-slate-600 mt-1" size={20} />
                                                        <div>
                                                            <p className="font-semibold text-lg">{addr.type} {addr.isDefault && <span className="text-xs bg-slate-200 text-slate-600 px-2 py-1 rounded ml-2">Default</span>}</p>
                                                            <p className="text-slate-800 font-medium">{addr.flatNo}</p>
                                                            {addr.landmark && <p className="text-slate-500 text-sm">Landmark: {addr.landmark}</p>}
                                                            <p className="text-slate-600">{addr.fullAddress}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === "favorites" && (
                                <div>
                                    <h2 className="text-2xl font-bold mb-6">Favorite Restaurants</h2>
                                    {favorites.length === 0 ? (
                                        <div className="text-center py-12">
                                            <div className="w-48 h-48 mx-auto mb-6 opacity-80">
                                                <img src="https://images.unsplash.com/photo-1574880531580-b2b5120a1ce5?q=80&w=400&auto=format&fit=crop" alt="No Favorites" className="w-full h-full object-cover rounded-full shadow-inner" />
                                            </div>
                                            <p className="text-slate-500 text-lg">No favorites yet. Start exploring and save the best spots!</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            {favorites.map((restaurant, idx) => (
                                                <div key={idx} className="bg-slate-50 rounded-xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition cursor-pointer group">
                                                    <div className="h-40 overflow-hidden relative">
                                                        <img src={`https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600&auto=format&fit=crop&sig=${idx}`} alt="Restaurant" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                                                        <div className="absolute top-3 right-3 bg-white/90 p-1.5 rounded-full shadow-sm text-red-500">
                                                            <Heart size={20} className="fill-current" />
                                                        </div>
                                                    </div>
                                                    <div className="p-4">
                                                        <p className="font-bold text-slate-800">Restaurant {idx + 1}</p>
                                                        <p className="text-sm text-slate-500">Favorite Restaurant</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
}
