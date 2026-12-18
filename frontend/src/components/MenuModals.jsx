import { useState } from "react";
import { X, Upload } from "lucide-react";

/* ===============================
   ADD CATEGORY MODAL
================================== */
export function AddCategoryModal({ onClose, onSave }) {
    const [name, setName] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onSave(name);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-slate-800">Add Category</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={22} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        autoFocus
                        type="text"
                        placeholder="Category Name (e.g. Starters)"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#0F4C5C] outline-none"
                        required
                    />

                    <button
                        type="submit"
                        className="w-full h-12 rounded-xl bg-[#0F4C5C] text-white font-semibold hover:bg-[#0c3f4b] transition"
                    >
                        Add Category
                    </button>
                </form>
            </div>
        </div>
    );
}

/* ===============================
   EDIT CATEGORY MODAL
================================== */
export function EditCategoryModal({ category, onClose, onSave }) {
    const [name, setName] = useState(category.name);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onSave(name);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-slate-800">Edit Category</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={22} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        autoFocus
                        type="text"
                        placeholder="Category Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#0F4C5C] outline-none"
                        required
                    />

                    <button
                        type="submit"
                        className="w-full h-12 rounded-xl bg-[#0F4C5C] text-white font-semibold hover:bg-[#0c3f4b] transition"
                    >
                        Save Changes
                    </button>
                </form>
            </div>
        </div>
    );
}

/* ===============================
   ADD PRODUCT MODAL
================================== */
export function AddProductModal({ categoryId, onClose, onSave }) {
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        isVeg: true,
        image: null,
    });

    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : files ? files[0] : value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    const inputStyle =
        "w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#0F4C5C] outline-none";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl my-8">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-slate-800">Add Item</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={22} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="name" placeholder="Item Name" className={inputStyle} onChange={handleChange} required />

                    <textarea
                        name="description"
                        placeholder="Description"
                        rows="2"
                        className={`${inputStyle} h-auto py-3 resize-none`}
                        onChange={handleChange}
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <input name="price" type="number" placeholder="Price (₹)" className={inputStyle} onChange={handleChange} required />

                        <div className="flex items-center gap-3 px-4 rounded-xl bg-slate-50 border border-slate-200">
                            <input
                                type="checkbox"
                                name="isVeg"
                                id="isVeg"
                                checked={formData.isVeg}
                                onChange={handleChange}
                                className="w-5 h-5 accent-green-600"
                            />
                            <label htmlFor="isVeg" className="text-slate-700 font-medium cursor-pointer">
                                Veg
                            </label>
                        </div>
                    </div>

                    {/* IMAGE UPLOAD */}
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center hover:border-[#0F4C5C] transition cursor-pointer relative">
                        <input type="file" name="image" accept="image/*" onChange={handleChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                        <div className="flex flex-col items-center gap-2 text-slate-500">
                            <Upload size={22} />
                            <span className="text-sm font-medium">
                                {formData.image ? formData.image.name : "Click to upload image"}
                            </span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full h-12 rounded-xl bg-[#0F4C5C] text-white font-semibold hover:bg-[#0c3f4b] transition"
                    >
                        Add Item
                    </button>
                </form>
            </div>
        </div>
    );
}

/* ===============================
   EDIT PRODUCT MODAL
================================== */
export function EditProductModal({ product, onClose, onSave }) {
    const [formData, setFormData] = useState({
        name: product.name || "",
        description: product.description || "",
        price: product.price || "",
        isVeg: product.isVeg ?? true,
        image: null,
    });

    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : files ? files[0] : value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    const inputStyle =
        "w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#0F4C5C] outline-none";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl my-8">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-slate-800">Edit Item</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={22} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="name" value={formData.name} className={inputStyle} onChange={handleChange} required />

                    <textarea
                        name="description"
                        value={formData.description}
                        rows="2"
                        className={`${inputStyle} h-auto py-3 resize-none`}
                        onChange={handleChange}
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <input name="price" type="number" value={formData.price} className={inputStyle} onChange={handleChange} required />

                        <div className="flex items-center gap-3 px-4 rounded-xl bg-slate-50 border border-slate-200">
                            <input
                                type="checkbox"
                                name="isVeg"
                                id="editIsVeg"
                                checked={formData.isVeg}
                                onChange={handleChange}
                                className="w-5 h-5 accent-green-600"
                            />
                            <label htmlFor="editIsVeg" className="text-slate-700 font-medium cursor-pointer">
                                Veg
                            </label>
                        </div>
                    </div>

                    {/* IMAGE UPDATE */}
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center hover:border-[#0F4C5C] transition cursor-pointer relative">
                        <input type="file" name="image" accept="image/*" onChange={handleChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                        <div className="flex flex-col items-center gap-2 text-slate-500">
                            <Upload size={22} />
                            <span className="text-sm font-medium">
                                {formData.image ? formData.image.name : "Upload new image (optional)"}
                            </span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full h-12 rounded-xl bg-[#0F4C5C] text-white font-semibold hover:bg-[#0c3f4b] transition"
                    >
                        Save Changes
                    </button>
                </form>
            </div>
        </div>
    );
}