import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { CheckCircle } from "lucide-react";

export default function Success() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            <div className="max-w-2xl mx-auto px-4 py-20 text-center">
                <div className="bg-white rounded-3xl p-12 shadow-sm">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="text-green-600" size={48} />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-800 mb-4">Order Placed Successfully!</h1>
                    <p className="text-slate-600 mb-8">
                        Your order has been confirmed and will be delivered soon.
                    </p>
                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={() => navigate("/user-dashboard")}
                            className="px-6 py-3 bg-[#0F4C5C] text-white rounded-full font-semibold hover:bg-[#0c3f4b] transition"
                        >
                            View Orders
                        </button>
                        <button
                            onClick={() => navigate("/food")}
                            className="px-6 py-3 bg-slate-100 text-slate-700 rounded-full font-semibold hover:bg-slate-200 transition"
                        >
                            Continue Shopping
                        </button>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
