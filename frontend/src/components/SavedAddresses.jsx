import { Home, Briefcase, MapPin, Plus } from "lucide-react";

export default function SavedAddresses({ addresses, selectedAddress, onSelectAddress, onAddNew }) {
    if (addresses.length === 0) {
        return (
            <div className="bg-slate-50 rounded-xl p-8 text-center border-2 border-dashed border-slate-200">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                    <MapPin className="text-slate-400" size={32} />
                </div>
                <p className="text-slate-500 font-medium mb-4">No saved addresses</p>
                <button
                    onClick={onAddNew}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0F4C5C] text-white rounded-full font-medium hover:bg-[#0c3f4b] transition"
                >
                    <Plus size={18} /> Add New Address
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr, idx) => {
                    const isSelected = selectedAddress?._id === addr._id || (!selectedAddress && addr.isDefault);

                    return (
                        <div
                            key={idx}
                            onClick={() => onSelectAddress(addr)}
                            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${isSelected
                                    ? "border-[#0F4C5C] bg-[#0F4C5C]/5 shadow-md"
                                    : "border-slate-200 hover:border-[#0F4C5C]/30 bg-white"
                                }`}
                        >
                            <div className="flex items-start gap-3">
                                <div className={`p-2 rounded-full mt-1 ${isSelected ? "bg-[#0F4C5C] text-white" : "bg-slate-100 text-slate-500"}`}>
                                    {addr.type === "Home" ? <Home size={18} /> : addr.type === "Work" ? <Briefcase size={18} /> : <MapPin size={18} />}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <p className="font-bold text-slate-800">{addr.type} Address</p>
                                        {addr.isDefault && (
                                            <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500 px-2 py-0.5 rounded-sm">Default</span>
                                        )}
                                    </div>
                                    <p className="text-sm font-medium text-slate-700">{addr.flatNo}</p>
                                    {addr.landmark && <p className="text-xs text-slate-500">Landmark: {addr.landmark}</p>}
                                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">{addr.fullAddress}</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <button
                onClick={onAddNew}
                className="w-full mt-2 py-3 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 font-semibold hover:bg-slate-50 hover:border-slate-400 hover:text-slate-700 transition flex items-center justify-center gap-2"
            >
                <Plus size={20} /> Add Another Address
            </button>
        </div>
    );
}
