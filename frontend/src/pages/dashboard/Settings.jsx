import API_BASE_URL from '../../config';
import { useEffect, useState } from "react";
import { Save, MapPin, Phone, Info, Clock, DollarSign } from "lucide-react";
import Popup from "../../components/Popup";

export default function Settings() {
    const [restaurant, setRestaurant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [popup, setPopup] = useState(null);

    // Edit states
    const [isEditingInfo, setIsEditingInfo] = useState(false);
    const [isEditingContact, setIsEditingContact] = useState(false);
    const [isEditingBusiness, setIsEditingBusiness] = useState(false);

    // Form data
    const [formData, setFormData] = useState({});

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/restaurants/my`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                setRestaurant(data);
                setFormData(data);
            }
        } catch (error) {
            console.error("Error fetching settings:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async (section) => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/restaurants/my`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData),
            });

            const data = await res.json();
            if (res.ok) {
                setRestaurant(data);
                setPopup({ type: "success", message: "Settings updated" });
                if (section === "info") setIsEditingInfo(false);
                if (section === "contact") setIsEditingContact(false);
                if (section === "business") setIsEditingBusiness(false);
            } else {
                setPopup({ type: "error", message: data.message });
            }
        } catch (error) {
            setPopup({ type: "error", message: "Update failed" });
        }
    };

    if (loading) return <div className="p-10 text-center text-slate-500">Loading settings...</div>;

    const SectionHeader = ({ title, icon: Icon, isEditing, onEdit, onSave, onCancel }) => (
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3 text-slate-800">
                <div className="p-2 bg-[#0F4C5C]/10 rounded-lg text-[#0F4C5C]">
                    <Icon size={20} />
                </div>
                <h2 className="text-lg font-bold">{title}</h2>
            </div>
            {isEditing ? (
                <div className="flex gap-2">
                    <button onClick={onCancel} className="px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 rounded-lg transition">Cancel</button>
                    <button onClick={onSave} className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#0F4C5C] text-white rounded-lg hover:bg-[#0c3f4b] transition">
                        <Save size={16} /> Save
                    </button>
                </div>
            ) : (
                <button onClick={onEdit} className="px-4 py-2 text-sm font-medium text-[#0F4C5C] hover:bg-[#0F4C5C]/5 rounded-lg transition">
                    Edit
                </button>
            )}
        </div>
    );

    const InputGroup = ({ label, name, value, type = "text", disabled }) => (
        <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-600">{label}</label>
            <input
                type={type}
                name={name}
                value={value || ""}
                onChange={handleChange}
                disabled={disabled}
                className={`w-full px-4 py-2.5 rounded-xl border outline-none transition ${disabled
                    ? "bg-slate-50 border-slate-200 text-slate-500"
                    : "bg-white border-slate-300 focus:border-[#0F4C5C] focus:ring-1 focus:ring-[#0F4C5C]"
                    }`}
            />
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto pb-20 space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
                <p className="text-slate-500">Manage your restaurant details</p>
            </div>

            {/* RESTAURANT INFO */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
                <SectionHeader
                    title="Restaurant Info"
                    icon={Info}
                    isEditing={isEditingInfo}
                    onEdit={() => setIsEditingInfo(true)}
                    onSave={() => handleSave("info")}
                    onCancel={() => { setIsEditingInfo(false); setFormData(restaurant); }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                        <InputGroup label="Restaurant Name" name="name" value={formData.name} disabled={!isEditingInfo} />
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-sm font-medium text-slate-600 mb-1.5 block">Description</label>
                        <textarea
                            name="description"
                            value={formData.description || ""}
                            onChange={handleChange}
                            disabled={!isEditingInfo}
                            rows={3}
                            className={`w-full px-4 py-2.5 rounded-xl border outline-none transition resize-none ${!isEditingInfo
                                ? "bg-slate-50 border-slate-200 text-slate-500"
                                : "bg-white border-slate-300 focus:border-[#0F4C5C] focus:ring-1 focus:ring-[#0F4C5C]"
                                }`}
                        />
                    </div>
                    <InputGroup label="Cuisines (comma separated)" name="cuisines" value={Array.isArray(formData.cuisines) ? formData.cuisines.join(", ") : formData.cuisines} disabled={!isEditingInfo} />
                </div>
            </div>

            {/* CONTACT INFO */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
                <SectionHeader
                    title="Contact & Location"
                    icon={MapPin}
                    isEditing={isEditingContact}
                    onEdit={() => setIsEditingContact(true)}
                    onSave={() => handleSave("contact")}
                    onCancel={() => { setIsEditingContact(false); setFormData(restaurant); }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputGroup label="Phone Number" name="phone" value={formData.phone} disabled={!isEditingContact} />
                    <InputGroup label="City" name="city" value={formData.city} disabled={!isEditingContact} />
                    <InputGroup label="Area / Locality" name="area" value={formData.area} disabled={!isEditingContact} />
                    <div className="md:col-span-2">
                        <InputGroup label="Full Address" name="address" value={formData.address} disabled={!isEditingContact} />
                    </div>
                </div>
            </div>

            {/* BUSINESS INFO */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
                <SectionHeader
                    title="Business Details"
                    icon={DollarSign}
                    isEditing={isEditingBusiness}
                    onEdit={() => setIsEditingBusiness(true)}
                    onSave={() => handleSave("business")}
                    onCancel={() => { setIsEditingBusiness(false); setFormData(restaurant); }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputGroup label="Cost for Two (₹)" name="costForTwo" type="number" value={formData.costForTwo} disabled={!isEditingBusiness} />
                    <InputGroup label="Base Prep Time (mins)" name="basePrepTime" type="number" value={formData.basePrepTime} disabled={!isEditingBusiness} />
                    <InputGroup label="Delivery Radius (km)" name="deliveryRadiusKm" type="number" value={formData.deliveryRadiusKm} disabled={!isEditingBusiness} />
                </div>
            </div>

            {popup && <Popup type={popup.type} message={popup.message} onClose={() => setPopup(null)} />}
        </div>
    );
}
