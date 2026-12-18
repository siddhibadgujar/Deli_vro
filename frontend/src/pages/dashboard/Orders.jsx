import API_BASE_URL from '../../config';
import { useEffect, useState } from "react";
import { ClipboardList, CheckCircle, Clock, Truck, XCircle, RefreshCw } from "lucide-react";
import { io } from "socket.io-client";

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("All");

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchOrders();
        // Poll every 30 seconds as fallback
        const interval = setInterval(fetchOrders, 30000);

        // Setup Socket.io
        let socket;
        let cancelled = false;

        const resolveRestaurantId = async () => {
            try {
                const storedUser = JSON.parse(localStorage.getItem("user"));
                if (storedUser?.restaurantId) {
                    return storedUser.restaurantId;
                }

                const res = await fetch(`${API_BASE_URL}/api/restaurants/my`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (!res.ok) {
                    return null;
                }

                const restaurant = await res.json();
                if (!restaurant?._id) {
                    return null;
                }

                const updatedUser = storedUser ? { ...storedUser, restaurantId: restaurant._id } : null;
                if (updatedUser) {
                    localStorage.setItem("user", JSON.stringify(updatedUser));
                }

                return restaurant._id;
            } catch (error) {
                console.error("Failed to resolve restaurant id:", error);
                return null;
            }
        };

        try {
            (async () => {
                const restaurantId = await resolveRestaurantId();

                if (cancelled || !restaurantId) {
                    return;
                }

                socket = io(`${API_BASE_URL}`);

                socket.emit("join_restaurant", restaurantId);

                socket.on("new_order", (newOrder) => {
                    console.log("New order received via socket!", newOrder);
                    // Add new order to top of list
                    setOrders(prev => [newOrder, ...prev]);

                    // Optional: Play a notification sound
                    try {
                        const audio = new Audio('/notification.mp3');
                        audio.play().catch(e => console.log("Audio play blocked by browser"));
                    } catch (e) { }
                });
                socket.on("order_status_updated", (updatedOrder) => {
                    setOrders(prev =>
                        prev.map(order => order._id === updatedOrder._id ? updatedOrder : order)
                    );
                });
            })();
        } catch (error) {
            console.error("Socket error:", error);
        }

        return () => {
            cancelled = true;
            clearInterval(interval);
            if (socket) socket.disconnect();
        };
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/orders`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                setOrders(data);
            }
        } catch (error) {
            console.error("Error fetching orders:", error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (orderId, newStatus) => {
        try {
            // Optimistic update
            setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));

            const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus }),
            });

            if (!res.ok) {
                // Revert if failed
                fetchOrders();
            }
        } catch (error) {
            console.error("Error updating status:", error);
            fetchOrders();
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "Placed": return "bg-blue-100 text-blue-700 border-blue-200";
            case "Preparing": return "bg-orange-100 text-orange-700 border-orange-200";
            case "Out_for_Delivery": return "bg-purple-100 text-purple-700 border-purple-200";
            case "Delivered": return "bg-green-100 text-green-700 border-green-200";
            case "Cancelled": return "bg-red-100 text-red-700 border-red-200";
            default: return "bg-slate-100 text-slate-700";
        }
    };

    const filteredOrders = filter === "All" ? orders : orders.filter(o => o.status === filter);

    if (loading) return <div className="p-10 text-center text-slate-500">Loading orders...</div>;

    return (
        <div className="max-w-5xl mx-auto pb-20">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <h1 className="text-2xl font-bold text-slate-800">Orders</h1>
                <button onClick={fetchOrders} className="flex items-center gap-2 text-slate-500 hover:text-[#0F4C5C] transition">
                    <RefreshCw size={18} /> Refresh
                </button>
            </div>

            {/* FILTERS */}
            <div className="flex gap-2 overflow-x-auto pb-4 mb-4 no-scrollbar">
                {["All", "Placed", "Preparing", "Out_for_Delivery", "Delivered", "Cancelled"].map(status => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${filter === status
                            ? "bg-[#0F4C5C] text-white shadow-md shadow-[#0F4C5C]/20"
                            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                            }`}
                    >
                        {status.replace(/_/g, " ")}
                    </button>
                ))}
            </div>

            {/* ORDERS LIST */}
            <div className="space-y-4">
                {filteredOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100">
                        <div className="w-48 h-48 mx-auto mb-6 opacity-80">
                            <img src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=400&auto=format&fit=crop" alt="No Orders" className="w-full h-full object-cover rounded-full shadow-inner" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800">No Orders Found</h3>
                        <p className="text-slate-500 text-base mt-2">Currently showing: {filter.replace(/_/g, " ")}. Wait for some new orders to roll in!</p>
                    </div>
                ) : (
                    filteredOrders.map(order => (
                        <div key={order._id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                            {/* HEADER */}
                            <div className="p-5 border-b border-slate-100 flex flex-wrap justify-between items-center gap-4 bg-slate-50/30">
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <span className="font-bold text-slate-800 text-lg">#{order._id.slice(-6).toUpperCase()}</span>
                                        <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${getStatusColor(order.status)}`}>
                                            {order.status.replace(/_/g, " ")}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-400">
                                        {new Date(order.createdAt).toLocaleString()}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-slate-500">Total Amount</p>
                                    <p className="text-xl font-extrabold text-[#0F4C5C]">₹{order.totalAmount}</p>
                                </div>
                            </div>

                            {/* BODY */}
                            <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Items */}
                                <div className="md:col-span-2 space-y-3">
                                    <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Items</h4>
                                    {order.items.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-center text-sm">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-slate-700">{item.quantity}x</span>
                                                <span className="text-slate-800">{item.name || item.product?.name}</span>
                                            </div>
                                            <span className="text-slate-600">₹{item.price * item.quantity}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Customer Info & Actions */}
                                <div className="border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 flex flex-col justify-between">
                                    <div className="mb-4">
                                        <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Deliver To</h4>
                                        <p className="text-slate-800 font-medium">{order.user?.name || "Guest"}</p>
                                        {/* Handle both old string format and new object format */}
                                        <div className="text-slate-600 text-sm mt-1">
                                            {typeof order.deliveryAddress === 'string' ? (
                                                <p>{order.deliveryAddress}</p>
                                            ) : (
                                                <>
                                                    <p className="font-medium text-slate-700">
                                                        {order.deliveryAddress?.type} Address
                                                        {order.deliveryAddress?.flatNo ? ` • ${order.deliveryAddress.flatNo}` : ''}
                                                    </p>
                                                    <p>{order.deliveryAddress?.fullAddress}</p>
                                                    {order.deliveryAddress?.landmark && <p className="text-xs text-slate-500">Landmark: {order.deliveryAddress.landmark}</p>}
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="space-y-2">
                                        {order.status === "Placed" && (
                                            <button
                                                onClick={() => updateStatus(order._id, "Preparing")}
                                                className="w-full py-2 bg-[#0F4C5C] text-white rounded-lg font-medium hover:bg-[#093540] transition flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle size={16} /> Accept & Prepare
                                            </button>
                                        )}
                                        {order.status === "Preparing" && (
                                            <button
                                                onClick={() => updateStatus(order._id, "Out_for_Delivery")}
                                                className="w-full py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition flex items-center justify-center gap-2"
                                            >
                                                <Truck size={16} /> Send for Delivery
                                            </button>
                                        )}
                                        {order.status === "Out_for_Delivery" && (
                                            <button
                                                onClick={() => updateStatus(order._id, "Delivered")}
                                                className="w-full py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle size={16} /> Mark Delivered
                                            </button>
                                        )}
                                        {["Placed", "Preparing"].includes(order.status) && (
                                            <button
                                                onClick={() => updateStatus(order._id, "Cancelled")}
                                                className="w-full py-2 bg-red-50 text-red-600 border border-red-100 rounded-lg font-medium hover:bg-red-100 transition flex items-center justify-center gap-2"
                                            >
                                                <XCircle size={16} /> Cancel Order
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
