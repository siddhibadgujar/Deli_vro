import React from 'react';
import { Plus, Minus, Search, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';

const OrderTab = ({ categories, products, restaurantId }) => {
    const { cartItems, addToCart, updateQuantity } = useCart();

    // Get quantity for a specific product from cart
    const getQuantity = (productId) => {
        const item = cartItems.find(item => item._id === productId);
        return item ? item.quantity : 0;
    };

    const handleAddToCart = (product) => {
        addToCart(product, restaurantId);
    };

    const handleRemoveFromCart = (productId) => {
        updateQuantity(productId, -1);
    };

    const renderProduct = (product) => {
        const quantity = getQuantity(product._id);

        return (
            <div key={product._id} className="flex gap-4 p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors rounded-lg">
                {/* Image */}
                <div className="w-32 h-32 flex-shrink-0 relative">
                    <img
                        src={product.image || "https://placehold.co/150"}
                        alt={product.name}
                        className="w-full h-full object-cover rounded-xl"
                    />
                    {/* Veg/NonVeg Badge on Image */}
                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-1.5 py-0.5 rounded text-[10px] font-bold shadow-sm">
                        {product.isVeg ? (
                            <span className="text-green-600">● VEG</span>
                        ) : (
                            <span className="text-red-600">● NON-VEG</span>
                        )}
                    </div>
                </div>

                {/* Info */}
                <div className="flex-1 flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start">
                            <h4 className="font-bold text-gray-800 text-lg">{product.name}</h4>
                        </div>
                        <p className="text-gray-500 text-sm mt-1 line-clamp-2">{product.description}</p>

                        <div className="flex items-center gap-1 mt-2 mb-2">
                            <div className="flex text-yellow-400 text-xs">
                                <Star className="w-3 h-3 fill-current" />
                                <Star className="w-3 h-3 fill-current" />
                                <Star className="w-3 h-3 fill-current" />
                                <Star className="w-3 h-3 fill-current" />
                                <Star className="w-3 h-3 text-gray-300" />
                            </div>
                            <span className="text-xs text-gray-400">(124)</span>
                        </div>
                    </div>

                    <div className="flex justify-between items-end mt-2">
                        <span className="font-semibold text-gray-800">₹{product.price}</span>

                        {/* Add Button */}
                        <div className="bg-white border border-gray-200 shadow-sm rounded-lg flex items-center overflow-hidden">
                            {quantity > 0 ? (
                                <>
                                    <button
                                        onClick={() => handleRemoveFromCart(product._id)}
                                        className="p-2 hover:bg-gray-100 text-gray-600 active:scale-95 transition-transform"
                                    >
                                        <Minus className="w-4 h-4" />
                                    </button>
                                    <span className="w-8 text-center font-medium text-gray-800 text-sm">{quantity}</span>
                                    <button
                                        onClick={() => handleAddToCart(product)}
                                        className="p-2 hover:bg-gray-100 text-emerald-600 active:scale-95 transition-transform"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </>
                            ) : (
                                <button
                                    onClick={() => handleAddToCart(product)}
                                    className="px-6 py-2 text-sm font-bold text-emerald-600 hover:bg-emerald-50 transition-colors uppercase"
                                >
                                    ADD
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const scrollToCategory = (catId) => {
        const element = document.getElementById(`cat-${catId}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <div className="flex gap-8 relative items-start">

            {/* Left Sidebar: Categories */}
            <div className="w-64 hidden md:block sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto pr-2 custom-scrollbar">
                <div className="space-y-1">
                    {categories.map((cat) => (
                        <button
                            key={cat._id}
                            onClick={() => scrollToCategory(cat._id)}
                            className="w-full text-left px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors text-sm font-medium border-l-4 border-transparent hover:border-emerald-500 focus:bg-emerald-50 focus:text-emerald-700 focus:border-emerald-500 outline-none"
                        >
                            {cat.name} ({products.filter(p => p.category === cat._id).length})
                        </button>
                    ))}
                </div>
            </div>

            {/* Right Content: Menu Items */}
            <div className="flex-1 min-w-0">

                {/* Mobile Category Horizontal Scroll */}
                <div className="md:hidden flex overflow-x-auto gap-3 pb-4 mb-4 no-scrollbar">
                    {categories.map((cat) => (
                        <button
                            key={cat._id}
                            onClick={() => scrollToCategory(cat._id)}
                            className="flex-shrink-0 px-4 py-2 bg-gray-100 rounded-full text-sm font-medium whitespace-nowrap text-gray-700"
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>

                <div className="space-y-8">
                    {categories.map((cat) => {
                        const catProducts = products.filter(p => p.category === cat._id);
                        if (catProducts.length === 0) return null;

                        return (
                            <div key={cat._id} id={`cat-${cat._id}`} className="scroll-mt-28">
                                <h3 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100 flex items-center justify-between">
                                    {cat.name}
                                    <span className="text-xs font-normal text-gray-400 bg-gray-50 px-2 py-1 rounded-full">{catProducts.length} items</span>
                                </h3>
                                <div className="bg-white">
                                    {catProducts.map(renderProduct)}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

        </div>
    );
};

export default OrderTab;
