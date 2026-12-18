import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";

export default function CartDrawer() {
    const navigate = useNavigate();
    const {
        cartItems,
        isCartOpen,
        setIsCartOpen,
        updateQuantity,
        removeFromCart,
        getCartTotal
    } = useCart();

    if (!isCartOpen) return null;

    return (
        <>
            {/* BACKDROP */}
            <div
                className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm transition-opacity"
                onClick={() => setIsCartOpen(false)}
            />

            {/* DRAWER */}
            <div className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-[70] shadow-2xl flex flex-col animate-slide-in-right">

                {/* HEADER */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <ShoppingBag className="text-[#0F4C5C]" />
                        Your Cart
                    </h2>
                    <button
                        onClick={() => setIsCartOpen(false)}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* ITEMS */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {cartItems.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                            <ShoppingBag size={48} className="opacity-20" />
                            <p className="font-medium">Cart is empty</p>
                            <button
                                onClick={() => setIsCartOpen(false)}
                                className="px-6 py-2 text-[#0F4C5C] font-semibold hover:bg-slate-50 rounded-full transition"
                            >
                                Browse Restaurants
                            </button>
                        </div>
                    ) : (
                        cartItems.map(item => (
                            <div key={item._id} className="flex gap-4">
                                {/* ITEM IMAGE */}
                                <div className="w-20 h-20 bg-slate-100 rounded-xl overflow-hidden shrink-0">
                                    {item.image ? (
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                                            <ShoppingBag size={20} />
                                        </div>
                                    )}
                                </div>

                                {/* ITEM DETAILS */}
                                <div className="flex-1 flex flex-col justify-between">
                                    <div className="flex justify-between items-start">
                                        <h3 className="font-semibold text-slate-800 line-clamp-1">{item.name}</h3>
                                        <p className="font-bold text-slate-800">₹{item.price * item.quantity}</p>
                                    </div>
                                    <div className="flex items-center gap-1 text-xs text-slate-500">
                                        <div className={`w-2 h-2 rounded-full ${item.isVeg ? "bg-green-500" : "bg-red-500"}`} />
                                        <span>{item.isVeg ? "Veg" : "Non-Veg"}</span>
                                    </div>

                                    {/* QTY CONTROLS */}
                                    <div className="flex justify-between items-center mt-2">
                                        <div className="flex items-center gap-3 bg-slate-50 rounded-lg p-1 border border-slate-200">
                                            <button
                                                onClick={() => item.quantity > 1 ? updateQuantity(item._id, -1) : removeFromCart(item._id)}
                                                className="w-6 h-6 flex items-center justify-center bg-white text-slate-600 rounded text-xs shadow-sm hover:text-[#0F4C5C] font-bold"
                                            >
                                                <Minus size={12} />
                                            </button>
                                            <span className="text-sm font-bold text-slate-800 w-4 text-center">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item._id, 1)}
                                                className="w-6 h-6 flex items-center justify-center bg-white text-slate-600 rounded text-xs shadow-sm hover:text-[#0F4C5C] font-bold"
                                            >
                                                <Plus size={12} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* FOOTER */}
                {cartItems.length > 0 && (
                    <div className="p-6 bg-white border-t border-slate-100 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] space-y-4">
                        <div className="space-y-2">
                            <div className="flex justify-between text-slate-600">
                                <span>Item Total</span>
                                <span>₹{getCartTotal()}</span>
                            </div>
                            <div className="flex justify-between text-slate-600">
                                <span>Delivery Fee</span>
                                <span>₹40</span>
                            </div>
                            <div className="flex justify-between text-slate-800 font-bold text-lg pt-2 border-t border-dashed border-slate-200">
                                <span>To Pay</span>
                                <span>₹{getCartTotal() + 40}</span>
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                setIsCartOpen(false);
                                navigate('/cart');
                            }}
                            className="w-full py-3.5 bg-[#0F4C5C] text-white font-bold rounded-xl hover:bg-[#0c3f4b] transition shadow-lg shadow-[#0F4C5C]/20 active:scale-95"
                        >
                            Checkout
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
