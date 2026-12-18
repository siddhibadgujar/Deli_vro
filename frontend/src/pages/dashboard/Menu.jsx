import API_BASE_URL from '../../config';
import { useEffect, useState } from "react";
import { Plus, Trash2, Edit2, Info, Utensils, AlertTriangle } from "lucide-react";
import { AddCategoryModal, AddProductModal, EditProductModal, EditCategoryModal } from "../../components/MenuModals";
import Popup from "../../components/Popup";

export default function Menu() {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modals state
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showEditCategoryModal, setShowEditCategoryModal] = useState(null); // stores category object
    const [showProductModal, setShowProductModal] = useState(null); // stores categoryId when open
    const [showEditProductModal, setShowEditProductModal] = useState(null); // stores product object
    const [popup, setPopup] = useState(null);

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchMenu();
    }, []);

    const fetchMenu = async () => {
        try {
            const [catRes, prodRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/menu/categories`, { headers: { Authorization: `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/menu/products`, { headers: { Authorization: `Bearer ${token}` } })
            ]);

            const catData = await catRes.json();
            const prodData = await prodRes.json();

            setCategories(catData);
            setProducts(prodData);
        } catch (error) {
            console.error("Error fetching menu:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddCategory = async (name) => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/menu/category`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ name }),
            });
            const data = await res.json();

            if (res.ok) {
                setCategories([...categories, data]);
                setShowCategoryModal(false);
                setPopup({ type: "success", message: "Category added successfully" });
            } else {
                setPopup({ type: "error", message: data.message });
            }
        } catch (error) {
            setPopup({ type: "error", message: "Failed to add category" });
        }
    };

    const handleEditCategory = async (newName) => {
        try {
            const id = showEditCategoryModal._id;
            const res = await fetch(`${API_BASE_URL}/api/menu/category/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ name: newName }),
            });

            const updatedCategory = await res.json();

            if (res.ok) {
                setCategories(categories.map(c => c._id === id ? updatedCategory : c));
                setShowEditCategoryModal(null);
                setPopup({ type: "success", message: "Category updated successfully" });
            } else {
                setPopup({ type: "error", message: updatedCategory.message });
            }
        } catch (error) {
            setPopup({ type: "error", message: "Failed to update category" });
        }
    };

    const handleDeleteCategory = async (category) => {
        // specific check: prevent delete if products exist
        const hasProducts = products.some(p => p.category === category._id);
        if (hasProducts) {
            setPopup({ type: "error", message: `Cannot delete "${category.name}" because it contains items. Please delete the items first.` });
            return;
        }

        if (!window.confirm(`Are you sure you want to delete category "${category.name}"?`)) return;

        try {
            const res = await fetch(`${API_BASE_URL}/api/menu/category/${category._id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.ok) {
                setCategories(categories.filter(c => c._id !== category._id));
                setPopup({ type: "success", message: "Category deleted" });
            }
        } catch (error) {
            setPopup({ type: "error", message: "Failed to delete category" });
        }
    };

    const handleAddProduct = async (formData) => {
        try {
            const data = new FormData();
            data.append("category", showProductModal); // categoryId
            Object.keys(formData).forEach(key => data.append(key, formData[key]));

            const res = await fetch(`${API_BASE_URL}/api/menu/product`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: data,
            });

            const newProduct = await res.json();

            if (res.ok) {
                setProducts([...products, newProduct]);
                setShowProductModal(null);
                setPopup({ type: "success", message: "Item added successfully" });
            } else {
                setPopup({ type: "error", message: newProduct.message });
            }
        } catch (error) {
            setPopup({ type: "error", message: "Failed to add item" });
        }
    };

    const handleEditProduct = async (formData) => {
        try {
            // formData here comes from the Modal which passes the raw object
            // We need to construct FormData for the API call
            const apiData = new FormData();

            // The modal passes a plain JS object, so we iterate
            Object.keys(formData).forEach(key => {
                // If it's the image: only append if it's a file (truthy)
                // If it's a boolean (isVeg), append as string 'true'/'false' or let formData handle it
                // We must ensure 'isVeg' is sent properly as text if backend expects boolean parsing
                if (key === 'image') {
                    if (formData[key] instanceof File) {
                        apiData.append(key, formData[key]);
                    }
                    return;
                }
                apiData.append(key, formData[key]);
            });

            const id = showEditProductModal._id;

            const res = await fetch(`${API_BASE_URL}/api/menu/product/${id}`, {
                method: "PATCH",
                headers: { Authorization: `Bearer ${token}` },
                body: apiData,
            });

            const updatedProduct = await res.json();

            if (res.ok) {
                // Determine category from updated product (it shouldn't change though based on this UI)
                const categoryId = updatedProduct.category;

                // If the product was moved or changed, we just update the local state matching ID
                setProducts(prevProducts => prevProducts.map(p => p._id === id ? updatedProduct : p));

                setShowEditProductModal(null);
                setPopup({ type: "success", message: "Item updated successfully" });
            } else {
                setPopup({ type: "error", message: updatedProduct.message });
            }
        } catch (error) {
            console.error(error);
            setPopup({ type: "error", message: "Failed to update item" });
        }
    };

    const handleDeleteProduct = async (id) => {
        if (!window.confirm("Are you sure you want to delete this item?")) return;

        try {
            const res = await fetch(`${API_BASE_URL}/api/menu/product/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.ok) {
                setProducts(products.filter(p => p._id !== id));
                setPopup({ type: "success", message: "Item deleted" });
            }
        } catch (error) {
            setPopup({ type: "error", message: "Failed to delete item" });
        }
    };

    const handleToggleAvailability = async (product) => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/menu/product/${product._id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ isAvailable: !product.isAvailable }),
            });

            if (res.ok) {
                setProducts(products.map(p => p._id === product._id ? { ...p, isAvailable: !p.isAvailable } : p));
            }
        } catch (error) {
            console.error("Error toggling availability");
        }
    }

    if (loading) return <div className="p-10 text-center text-slate-500">Loading menu...</div>;

    return (
        <div className="max-w-5xl mx-auto pb-20">

            {/* HEADER */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Menu Management</h1>
                    <p className="text-slate-500">Organize your menu categories and items</p>
                </div>
                <button
                    onClick={() => setShowCategoryModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0F4C5C] text-white font-medium hover:bg-[#0c3f4b] transition shadow-lg shadow-[#0F4C5C]/20"
                >
                    <Plus size={20} />
                    Add Category
                </button>
            </div>

            {/* MENU LIST */}
            <div className="space-y-8">
                {categories.length === 0 ? (
                    <div className="text-center p-12 bg-white rounded-3xl border border-dashed border-slate-300">
                        <p className="text-slate-500 mb-4">No categories found. Start by adding one.</p>
                        <button
                            onClick={() => setShowCategoryModal(true)}
                            className="text-[#0F4C5C] font-semibold hover:underline"
                        >
                            + Add First Category
                        </button>
                    </div>
                ) : (
                    categories.map(cat => {
                        const catProducts = products.filter(p => p.category === cat._id);

                        return (
                            <div key={cat._id} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                                {/* CATEGORY HEADER */}
                                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                                        {cat.name}
                                        <span className="text-slate-400 text-sm font-normal">({catProducts.length} items)</span>
                                    </h2>

                                    <div className="flex items-center gap-3">
                                        {/* Edit Category */}
                                        <button
                                            onClick={() => setShowEditCategoryModal(cat)}
                                            className="p-1.5 text-slate-400 hover:text-[#0F4C5C] hover:bg-[#0F4C5C]/10 rounded-lg transition"
                                            title="Edit Category Name"
                                        >
                                            <Edit2 size={16} />
                                        </button>

                                        {/* Delete Category */}
                                        <button
                                            onClick={() => handleDeleteCategory(cat)}
                                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                            title="Delete Category"
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                        <div className="w-px h-6 bg-slate-200 mx-1"></div>

                                        <button
                                            onClick={() => setShowProductModal(cat._id)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-sm font-medium hover:border-[#0F4C5C] hover:text-[#0F4C5C] transition"
                                        >
                                            <Plus size={16} />
                                            Add Item
                                        </button>
                                    </div>
                                </div>

                                {/* PRODUCT LIST */}
                                <div className="p-6">
                                    {catProducts.length === 0 ? (
                                        <p className="text-slate-400 text-sm italic">No items in this category yet.</p>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {catProducts.map(product => (
                                                <div key={product._id} className={`flex gap-4 p-4 rounded-2xl border transition-all ${product.isAvailable ? "bg-white border-slate-100 hover:border-slate-300" : "bg-slate-50 border-slate-100 opacity-75"}`}>
                                                    {/* IMAGE */}
                                                    <div className="w-24 h-24 shrink-0 bg-slate-100 rounded-xl overflow-hidden">
                                                        {product.image ? (
                                                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                                <Utensils size={24} />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* INFO */}
                                                    <div className="flex-1 flex flex-col justify-between">
                                                        <div>
                                                            <div className="flex justify-between items-start">
                                                                <h3 className="font-semibold text-slate-800 line-clamp-1">{product.name}</h3>
                                                                <div className={`w-2.5 h-2.5 rounded-full ${product.isVeg ? "bg-green-500" : "bg-red-500"}`} title={product.isVeg ? "Veg" : "Non-Veg"} />
                                                            </div>
                                                            <p className="text-slate-500 text-xs line-clamp-1 mt-1">{product.description}</p>
                                                            <p className="text-slate-800 font-bold mt-2">₹{product.price}</p>
                                                        </div>

                                                        {/* ACTIONS */}
                                                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-50">
                                                            <button
                                                                onClick={() => handleToggleAvailability(product)}
                                                                className={`text-xs font-medium px-2 py-1 rounded-md ${product.isAvailable ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
                                                            >
                                                                {product.isAvailable ? "In Stock" : "Out of Stock"}
                                                            </button>

                                                            <div className="flex gap-2">
                                                                <button onClick={() => setShowEditProductModal(product)} className="p-1.5 text-slate-400 hover:text-[#0F4C5C] hover:bg-[#0F4C5C]/10 rounded-lg transition">
                                                                    <Edit2 size={16} />
                                                                </button>
                                                                <button onClick={() => handleDeleteProduct(product._id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition">
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {showCategoryModal && (
                <AddCategoryModal
                    onClose={() => setShowCategoryModal(false)}
                    onSave={handleAddCategory}
                />
            )}

            {showEditCategoryModal && (
                <EditCategoryModal
                    category={showEditCategoryModal}
                    onClose={() => setShowEditCategoryModal(null)}
                    onSave={handleEditCategory}
                />
            )}

            {showProductModal && (
                <AddProductModal
                    categoryId={showProductModal}
                    onClose={() => setShowProductModal(null)}
                    onSave={handleAddProduct}
                />
            )}

            {showEditProductModal && (
                <EditProductModal
                    product={showEditProductModal}
                    onClose={() => setShowEditProductModal(null)}
                    onSave={handleEditProduct}
                />
            )}

            {popup && (
                <Popup
                    type={popup.type}
                    message={popup.message}
                    onClose={() => setPopup(null)}
                />
            )}
        </div>
    );
}
