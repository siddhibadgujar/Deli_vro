import API_BASE_URL from '../config';
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";
import { MapPin, Trash2, Plus, CreditCard, Wallet, X, ArrowLeft } from "lucide-react";
import axios from "axios";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "../components/CheckoutForm";
import SavedAddresses from "../components/SavedAddresses";
import AddressModal from "../components/AddressModal";

// Load publishable key from Vite env
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "pk_test_51O2qGgSBlbSWeQ1K1xRyO8h1w7vI5sH0oPZ9R2V5y0e8rT3nC4h8c4Tq8X0vG0");

export default function Cart() {
    const navigate = useNavigate();
    const { cartItems, updateQuantity, removeFromCart, getCartTotal, clearCart } = useCart();
    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState("COD");
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [clientSecret, setClientSecret] = useState(null);

    const token = localStorage.getItem("token");
    const deliveryFee = 40;
    const orderTotal = getCartTotal() + deliveryFee;

    useEffect(() => {
        if (token) {
            fetchAddresses();
        }
    }, [token]);

    const fetchAddresses = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/api/users/address`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.data && res.data.length > 0) {
                setAddresses(res.data);
                if (!selectedAddress) {
                    const defaultAddr = res.data.find(a => a.isDefault) || res.data[0];
                    setSelectedAddress(defaultAddr);
                }
            }
        } catch (error) {
            console.error("Error fetching addresses:", error);
        }
    };

    const handleCheckout = async () => {
        if (!token) {
            alert("Please login to continue");
            navigate("/login");
            return;
        }

        if (!selectedAddress) {
            alert("Please select a delivery address");
            return;
        }

        if (cartItems.length === 0) {
            alert("Your cart is empty");
            return;
        }

        if (paymentMethod === "Online") {
            try {
                setLoading(true);

                const payload = {
                    restaurantId: cartItems[0].restaurantId,
                    items: cartItems.map(item => ({ product: item._id, quantity: item.quantity })),
                    deliveryFee,
                    amount: orderTotal
                };

                const res = await axios.post(`${API_BASE_URL}/api/payment/create-payment-intent`, payload, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (!res.data || !res.data.clientSecret) {
                    throw new Error('Failed to get client secret from server');
                }

                setClientSecret(res.data.clientSecret);
                setShowPaymentModal(true);

            } catch (error) {
                console.error("Error creating payment intent:", error);
                alert(error?.response?.data?.message || error.message || "Failed to initialize payment");
            } finally {
                setLoading(false);
            }
        } else {
            createOrder("Pending", null);
        }
    };

    const handleOnlinePaymentSuccess = async (transactionId) => {
        setShowPaymentModal(false);
        await createOrder("Paid", transactionId);
    };

    const createOrder = async (paymentStatus, transactionId) => {
        setLoading(true);
        try {
            const orderRes = await axios.post(
                `${API_BASE_URL}/api/orders`,
                {
                    restaurantId: cartItems[0].restaurantId,
                    items: cartItems.map(item => ({ product: item._id, name: item.name, price: item.price, quantity: item.quantity })),
                    totalAmount: orderTotal,
                    deliveryFee,
                    deliveryAddress: selectedAddress,
                    paymentMethod: paymentMethod,
                    paymentStatus: paymentStatus,
                    transactionId: transactionId
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            clearCart();
            setShowPaymentModal(false);
            navigate("/success");
        } catch (error) {
            console.error("Order creation error:", error);
            alert(error?.response?.data?.message || "Failed to create order. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
                <div className="flex items-center gap-4 mb-8">
                    <button onClick={() => window.history.back()} className="p-2 hover:bg-gray-200 bg-gray-100 rounded-full transition text-gray-700">
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className="text-3xl font-bold text-slate-800">Your Cart</h1>
                </div>

                {cartItems.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center">
                        <p className="text-slate-500 text-lg mb-4">Your cart is empty</p>
                        <button onClick={() => navigate("/food")} className="px-6 py-3 bg-[#0F4C5C] text-white rounded-full font-semibold hover:bg-[#0c3f4b] transition">Browse Restaurants</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-4">
                            {cartItems.map((item) => (
                                <div key={item._id} className="bg-white rounded-2xl p-6 flex gap-4">
                                    <img src={item.image || "/placeholder.jpg"} alt={item.name} className="w-24 h-24 rounded-xl object-cover" />
                                    <div className="flex-1">
                                        <h3 className="font-bold text-lg">{item.name}</h3>
                                        <p className="text-slate-600">Rs. {item.price}</p>
                                        <div className="flex items-center gap-3 mt-2">
                                            <button onClick={() => updateQuantity(item._id, -1)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center font-bold">-</button>
                                            <span className="font-semibold">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item._id, 1)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center font-bold">+</button>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <div className="bg-white rounded-2xl p-6">
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-xl font-bold">Delivery Address</h2>
                                </div>
                                <SavedAddresses addresses={addresses} selectedAddress={selectedAddress} onSelectAddress={setSelectedAddress} onAddNew={() => setShowAddressModal(true)} />
                            </div>

                            <div className="bg-white rounded-2xl p-6">
                                <h2 className="text-xl font-bold mb-4">Payment Method</h2>
                                <div className="space-y-3">
                                    <div onClick={() => setPaymentMethod("COD")} className={`p-4 rounded-xl border-2 cursor-pointer transition flex items-center gap-3 ${paymentMethod === "COD" ? "border-[#0F4C5C] bg-[#0F4C5C]/5" : "border-slate-200 hover:border-slate-300"}`}> <Wallet size={24} className="text-slate-600" /> <div><p className="font-semibold">Cash on Delivery</p><p className="text-sm text-slate-600">Pay when you receive</p></div></div>
                                    <div onClick={() => setPaymentMethod("Online")} className={`p-4 rounded-xl border-2 cursor-pointer transition flex items-center gap-3 ${paymentMethod === "Online" ? "border-[#0F4C5C] bg-[#0F4C5C]/5" : "border-slate-200 hover:border-slate-300"}`}> <CreditCard size={24} className="text-slate-600" /> <div><p className="font-semibold">Online Payment</p><p className="text-sm text-slate-600">Pay securely online</p></div></div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-6 h-fit sticky top-24">
                            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
                            <div className="space-y-2 mb-4">
                                <div className="flex justify-between"><span>Subtotal</span><span>Rs. {getCartTotal()}</span></div>
                                <div className="flex justify-between"><span>Delivery Fee</span><span>Rs. {deliveryFee}</span></div>
                                <div className="border-t pt-2 flex justify-between font-bold text-lg"><span>Total</span><span>Rs. {orderTotal}</span></div>
                            </div>
                            <button onClick={handleCheckout} disabled={loading || !selectedAddress} className="w-full py-3 bg-[#0F4C5C] text-white rounded-xl font-semibold hover:bg-[#0c3f4b] transition disabled:opacity-50 disabled:cursor-not-allowed">{loading ? "Processing..." : "Place Order"}</button>
                            <p className="text-xs text-slate-500 text-center mt-2">Payment: {paymentMethod === "COD" ? "Cash on Delivery" : "Online Payment"}</p>
                        </div>
                    </div>
                )}
            </div>

            {showPaymentModal && clientSecret && (
                <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
                    <CheckoutForm amount={orderTotal} onClose={() => setShowPaymentModal(false)} onSuccess={handleOnlinePaymentSuccess} />
                </Elements>
            )}

            <AddressModal isOpen={showAddressModal} onClose={() => setShowAddressModal(false)} onSave={(newAddresses) => { setAddresses(newAddresses); const defaultAddr = newAddresses.find(a => a.isDefault) || newAddresses[0]; setSelectedAddress(defaultAddr); }} />

            <Footer />
        </div>
    );
}

