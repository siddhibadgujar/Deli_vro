import API_BASE_URL from '../config';
import { useState } from "react";
import axios from "axios";
import { X, Home, Briefcase, MapPin } from "lucide-react";

export default function AddressModal({ isOpen, onClose, onSave }) {
    const [formData, setFormData] = useState({
        type: "Home",
        flatNo: "",
        landmark: "",
        fullAddress: "",
        isDefault: false
    });
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const res = await axios.post(`${API_BASE_URL}/api/users/address`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            onSave(res.data); // Return updated addresses array
            onClose();
            setFormData({ type: "Home", flatNo: "", landmark: "", fullAddress: "", isDefault: false });
        } catch (error) {
            console.error("Error adding address:", error);
            const msg = error?.response?.data?.message || error.message || "Failed to add address.";
            alert(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-md transition-opacity"
                onClick={onClose}
            ></div>

            {/* Modal Content */}
            <div className="relative w-full max-w-md bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden transform transition-all scale-100">
                <div className="flex items-center justify-between p-6 border-b border-slate-200/50">
                    <h2 className="text-xl font-bold text-slate-800">Add New Address</h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-slate-200/50 transition-colors text-slate-500"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {/* Address Type Selection */}
                    <div className="flex gap-3">
                        {["Home", "Work", "Other"].map(type => (
                            <button
                                key={type}
                                type="button"
                                onClick={() => setFormData({ ...formData, type })}
                                className={`flex-1 py-2 px-3 rounded-xl border-2 flex items-center justify-center gap-2 font-medium transition-colors ${formData.type === type
                                        ? "border-[#0F4C5C] bg-[#0F4C5C]/10 text-[#0F4C5C]"
                                        : "border-slate-200 text-slate-500 hover:border-slate-300 bg-white/50"
                                    }`}
                            >
                                {type === "Home" && <Home size={16} />}
                                {type === "Work" && <Briefcase size={16} />}
                                {type === "Other" && <MapPin size={16} />}
                                {type}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">Flat / House No / Building</label>
                            <input
                                type="text"
                                required
                                value={formData.flatNo}
                                onChange={(e) => setFormData({ ...formData, flatNo: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/20 focus:border-[#0F4C5C] transition-all"
                                placeholder="e.g. A-501, Sunrise Apts"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">Detailed Address</label>
                            <textarea
                                required
                                value={formData.fullAddress}
                                onChange={(e) => setFormData({ ...formData, fullAddress: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/20 focus:border-[#0F4C5C] transition-all resize-none h-24"
                                placeholder="Street, Area, City"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">Landmark (Optional)</label>
                            <input
                                type="text"
                                value={formData.landmark}
                                onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/20 focus:border-[#0F4C5C] transition-all"
                                placeholder="e.g. Opposite City Mall"
                            />
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                            <input
                                type="checkbox"
                                id="isDefault"
                                checked={formData.isDefault}
                                onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                                className="w-5 h-5 rounded border-slate-300 text-[#0F4C5C] focus:ring-[#0F4C5C]"
                            />
                            <label htmlFor="isDefault" className="text-sm font-medium text-slate-700 cursor-pointer">
                                Set as default address
                            </label>
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-gradient-to-r from-[#0F4C5C] to-[#1a6b80] text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                        >
                            {loading ? "Saving..." : "Save Address"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
