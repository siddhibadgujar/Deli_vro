import API_BASE_URL from '../config';
import axios from 'axios';
import Navbar from '../components/Navbar';
import RestaurantTabs from '../components/RestaurantTabs';
import OverviewTab from '../components/OverviewTab';
import PhotosTab from '../components/PhotosTab';
import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { Star, MapPin, Clock, Search, CheckCircle2, ShoppingBag, Plus, Minus, Utensils, ArrowLeft } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function RestaurantDetail() {
    const { id } = useParams();
    const [restaurant, setRestaurant] = useState(null);
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("Order Online");
    const [activeCategory, setActiveCategory] = useState(null);

    const [reviewRating, setReviewRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);

    const { addToCart, cartItems, updateQuantity, getCartCount, setIsCartOpen } = useCart();

    // Refs for scrolling
    const categoryRefs = useRef({});

    useEffect(() => {
        fetchRestaurantDetails();
    }, [id]);

    const fetchRestaurantDetails = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/menu/full/${id}`);
            const data = await res.json();

            if (res.ok) {
                setRestaurant(data.restaurant);
                setCategories(data.categories);
                setProducts(data.products);
                if (data.categories.length > 0) {
                    setActiveCategory(data.categories[0]._id);
                }
            }
        } catch (error) {
            console.error("Error fetching details:", error);
        } finally {
            setLoading(false);
        }
    };

    const scrollToCategory = (catId) => {
        setActiveCategory(catId);
        categoryRefs.current[catId]?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    // Derived state for filtering
    const [showVegOnly, setShowVegOnly] = useState(false);

    // Helper to get quantity in cart
    const getQty = (productId) => {
        const item = cartItems.find(i => i._id === productId);
        return item ? item.quantity : 0;
    }

    if (loading) return (
        <>
            <Navbar />
            <div className="flex items-center justify-center min-h-screen bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F4C5C]"></div>
            </div>
        </>
    );

    if (!restaurant) return (
        <>
            <Navbar />
            <div className="p-10 text-center text-red-500 font-bold">Restaurant not found</div>
        </>
    );

    const isOpen = restaurant.isOpen; // Assuming backend sends this based on time

    return (
        <div className="bg-slate-50 min-h-screen pb-20 relative">
            <Navbar />

            {/* HERO SECTION */}
            <div className="relative h-64 md:h-80 lg:h-96 bg-gray-900">
                {/* Back Button */}
                <button
                    onClick={() => window.history.back()}
                    className="absolute top-4 left-4 md:top-8 md:left-8 z-10 p-2.5 bg-black/40 backdrop-blur-md hover:bg-black/60 rounded-full text-white transition border border-white/10 shadow-lg flex items-center gap-2 pr-4"
                >
                    <ArrowLeft size={20} />
                    <span className="text-sm font-medium hidden sm:block">Back</span>
                </button>

                <div className="absolute inset-0 grid grid-cols-4 grid-rows-2 gap-1 opacity-60">
                    {/* Main Hero Image */}
                    <div className="col-span-2 row-span-2 relative overflow-hidden">
                        <img
                            src={restaurant.mainImages?.[0] || restaurant.imageUrl}
                            alt="Main"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    {/* Secondary Images (Grid) */}
                    <div className="hidden sm:block col-span-1 row-span-1 relative overflow-hidden">
                        <img src={restaurant.mainImages?.[1] || restaurant.imageUrl} alt="Gallery 1" className="w-full h-full object-cover" />
                    </div>
                    <div className="hidden sm:block col-span-1 row-span-1 relative overflow-hidden">
                        <img src={restaurant.mainImages?.[2] || restaurant.imageUrl} alt="Gallery 2" className="w-full h-full object-cover" />
                    </div>
                    <div className="hidden sm:block col-span-1 row-span-1 relative overflow-hidden">
                        <img src={restaurant.mainImages?.[3] || restaurant.imageUrl} alt="Gallery 3" className="w-full h-full object-cover" />
                    </div>
                    <div className="hidden sm:flex col-span-1 row-span-1 relative overflow-hidden bg-slate-800 items-center justify-center text-white cursor-pointer hover:bg-slate-700 transition">
                        <span className="font-bold text-sm md:text-lg">+ View Gallery</span>
                    </div>
                </div>

                {/* OWNER BADGE */}
                {restaurant.owner && (
                    <div className="absolute bottom-6 md:bottom-10 right-4 md:right-8 flex flex-row-reverse md:flex-row items-center gap-3 bg-black/40 backdrop-blur-md text-white p-2 md:pr-4 md:pl-2 rounded-full border border-white/20 shadow-2xl z-20 hover:scale-105 transition-transform cursor-pointer">
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-white/40 overflow-hidden shadow-inner bg-slate-800 shrink-0">
                            {restaurant.owner.photo ? (
                                <img src={restaurant.owner.photo} alt={restaurant.owner.name} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center font-bold text-lg">
                                    {restaurant.owner.name ? restaurant.owner.name.charAt(0).toUpperCase() : 'O'}
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col items-end md:items-start text-right md:text-left pr-3 md:pr-0 pl-0 md:pl-2">
                            <span className="text-xs md:text-base font-bold leading-none">{restaurant.owner.name || 'Owner'}</span>
                        </div>
                    </div>
                )}

                {/* INFO OVERLAY */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-4 md:p-8 text-white">
                    <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-end gap-6">
                        <div>
                            <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-1 md:mb-2 shadow-black drop-shadow-md">{restaurant.name}</h1>
                            <p className="text-slate-200 text-sm md:text-lg mb-2">{restaurant.cuisines.join(", ")}</p>
                            <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs md:text-sm font-medium text-slate-300">
                                <span className="flex items-center gap-1"><MapPin size={14} className="md:w-4 md:h-4" /> {restaurant.area}, {restaurant.city}</span>
                                <span className="flex items-center gap-1"><Clock size={14} className="md:w-4 md:h-4" /> {restaurant.basePrepTime + 15} mins</span>
                                <span>₹{restaurant.costForTwo} for two</span>

                                {/* LIVE STATUS INDICATOR */}
                                {isOpen ? (
                                    <span className="flex items-center gap-1 text-green-400 font-bold bg-green-400/10 px-2 py-0.5 rounded border border-green-400/20">
                                        Open Now
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1 text-red-400 font-bold bg-red-400/10 px-2 py-0.5 rounded border border-red-400/20">
                                        Closed
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2 md:gap-3 shrink-0">
                            <div className="bg-green-600 px-2 py-1 md:px-3 md:py-1.5 rounded-lg md:rounded-xl flex items-center gap-1 shadow-lg">
                                <span className="font-bold text-sm md:text-xl">{restaurant.rating || "4.2"}</span>
                                <Star size={14} className="md:w-4 md:h-4" fill="white" />
                            </div>
                            <div className="flex flex-col">
                                <span className="font-bold text-sm">1K+ ratings</span>
                                <span className="text-xs text-slate-400">500+ reviews</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* TABS (Sticky) */}
            <RestaurantTabs activeTab={activeTab} setActiveTab={setActiveTab} restaurant={restaurant} />

            {/* CONTENT AREA */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">

                {/* OVERVIEW TAB */}
                {activeTab === "Overview" && <OverviewTab restaurant={restaurant} />}

                {/* PHOTOS TAB */}
                {activeTab === "Photos" && <PhotosTab images={restaurant.mainImages} />}

                {/* REVIEWS TAB */}
                {activeTab === "Reviews" && (
                    <div className="space-y-8">
                        {/* REVIEW FORM (Only if logged in and not an owner) */}
                        {localStorage.getItem("token") && JSON.parse(localStorage.getItem("user"))?.role === "user" ? (
                            <form
                                onSubmit={async (e) => {
                                    e.preventDefault();
                                    const form = e.target;
                                    const comment = form.comment.value;
                                    try {
                                        const res = await fetch(`${API_BASE_URL}/api/reviews`, {
                                            method: 'POST',
                                            headers: {
                                                'Content-Type': 'application/json',
                                                'Authorization': `Bearer ${localStorage.getItem("token")}`
                                            },
                                            body: JSON.stringify({ restaurantId: restaurant._id, rating: reviewRating, comment })
                                        });
                                        if (res.ok) {
                                            const newReview = await res.json();
                                            const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

                                            // Optimistic Update
                                            setRestaurant(prev => ({
                                                ...prev,
                                                reviews: [
                                                    { ...newReview, user: { name: currentUser.name || "You" } },
                                                    ...(prev.reviews || [])
                                                ]
                                            }));

                                            form.reset();
                                            setReviewRating(5);
                                        } else {
                                            const err = await res.json();
                                            alert(err.message || "Failed to submit review");
                                        }
                                    } catch (err) {
                                        console.error(err);
                                    }
                                }}
                                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
                            >
                                <h3 className="text-xl font-bold text-slate-800 mb-4">Write a Review</h3>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Rating</label>
                                    <div className="flex gap-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                type="button"
                                                key={star}
                                                className="focus:outline-none transition-transform hover:scale-110"
                                                onClick={() => setReviewRating(star)}
                                                onMouseEnter={() => setHoverRating(star)}
                                                onMouseLeave={() => setHoverRating(0)}
                                            >
                                                <Star
                                                    size={28}
                                                    className={`transition-colors ${star <= (hoverRating || reviewRating)
                                                        ? "fill-yellow-400 text-yellow-400 drop-shadow-sm"
                                                        : "text-slate-300"
                                                        }`}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Your Review</label>
                                    <textarea name="comment" required rows="3" placeholder="How was your food and experience?" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-[#0F4C5C] focus:ring-1 focus:ring-[#0F4C5C] resize-none"></textarea>
                                </div>
                                <button type="submit" className="w-full md:w-auto px-6 py-2.5 bg-[#0F4C5C] text-white font-semibold rounded-xl hover:bg-[#0c3f4b] transition shadow-md shadow-[#0F4C5C]/20">
                                    Submit Review
                                </button>
                            </form>
                        ) : (
                            <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 text-center">
                                <p className="text-blue-800 font-medium">Please log in as a user to write a review.</p>
                            </div>
                        )}

                        {/* REVIEWS LIST */}
                        <div>
                            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                                Customer Reviews
                                <span className="text-sm font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{restaurant.reviews ? restaurant.reviews.length : 0}</span>
                            </h3>

                            {(!restaurant.reviews || restaurant.reviews.length === 0) ? (
                                <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-slate-100">
                                    <Star size={48} className="mx-auto text-slate-200 mb-4" />
                                    <p className="text-slate-500 font-medium">No reviews yet. Be the first to review!</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {restaurant.reviews.map((rev) => (
                                        <div key={rev._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-start hover:shadow-md transition">
                                            <div className="flex items-center gap-3 mb-4 w-full">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0F4C5C] to-[#3ECF8E] text-white flex items-center justify-center font-bold text-lg shadow-sm">
                                                    {rev.user?.name ? rev.user.name.charAt(0).toUpperCase() : "U"}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-bold text-slate-800">{rev.user?.name || "Anonymous User"}</p>
                                                    <p className="text-xs text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</p>
                                                </div>
                                                <div className="flex bg-green-50 px-2 py-1 rounded-lg border border-green-100">
                                                    {[...Array(rev.rating)].map((_, i) => <Star key={i} size={14} className="fill-green-500 text-green-500" />)}
                                                </div>
                                            </div>
                                            <p className="text-slate-600 text-sm leading-relaxed">{rev.comment}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ORDER ONLINE TAB */}
                {activeTab === "Order Online" && (
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

                        {/* LEFT SIDEBAR (Sticky Category List) */}
                        <div className="hidden lg:block lg:col-span-1">
                            <div className="sticky top-40 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-4 bg-gray-50 border-b border-gray-100 font-bold text-gray-700">
                                    Categories
                                </div>
                                <div className="max-h-[70vh] overflow-y-auto">
                                    {categories.map(cat => (
                                        <button
                                            key={cat._id}
                                            onClick={() => scrollToCategory(cat._id)}
                                            className={`w-full text-left px-5 py-3 text-sm font-medium transition border-l-4 ${activeCategory === cat._id
                                                ? "bg-emerald-50 text-[#0F4C5C] border-[#0F4C5C]"
                                                : "text-gray-600 hover:bg-gray-50 border-transparent"
                                                }`}
                                        >
                                            <div className="flex justify-between items-center">
                                                <span>{cat.name}</span>
                                                <span className="text-xs text-gray-400 bg-white px-1.5 py-0.5 rounded border border-gray-100">
                                                    {products.filter(p => p.category === cat._id).length}
                                                </span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* MAIN MENU CONTENT */}
                        <div className="lg:col-span-3 space-y-10">

                            {/* FILTERS */}
                            <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200">
                                <div className="flex items-center gap-2">
                                    <label className="inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={showVegOnly}
                                            onChange={(e) => setShowVegOnly(e.target.checked)}
                                            className="sr-only peer"
                                        />
                                        <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                                        <span className="ms-3 text-sm font-medium text-gray-700">Veg Only</span>
                                    </label>
                                </div>
                            </div>

                            {/* CATEGORY SECTIONS */}
                            {categories.map(cat => {
                                const catProducts = products.filter(p => p.category === cat._id);
                                const filteredProducts = showVegOnly ? catProducts.filter(p => p.isVeg) : catProducts;

                                if (filteredProducts.length === 0) return null;

                                return (
                                    <div key={cat._id} ref={el => categoryRefs.current[cat._id] = el} className="scroll-mt-44">
                                        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                                            {cat.name}
                                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                                            <span className="text-sm font-normal text-slate-500">{filteredProducts.length} items</span>
                                        </h2>

                                        <div className="space-y-6">
                                            {filteredProducts.map(product => {
                                                const qty = getQty(product._id);

                                                return (
                                                    <div key={product._id} className="group relative bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row gap-6">
                                                        {/* TEXT INFO */}
                                                        <div className="flex-1">
                                                            <div className="flex items-start gap-2 mb-2">
                                                                <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${product.isVeg ? "border-green-600" : "border-red-600"}`}>
                                                                    <div className={`w-2 h-2 rounded-full ${product.isVeg ? "bg-green-600" : "bg-red-600"}`} />
                                                                </div>
                                                                {product.isBestSeller && (
                                                                    <span className="text-[10px] font-bold text-orange-500 bg-orange-50 px-1.5 py-0.5 rounded uppercase tracking-wide">Bestseller</span>
                                                                )}
                                                            </div>

                                                            <h3 className="text-lg font-bold text-slate-800 mb-1">{product.name}</h3>
                                                            <p className="font-bold text-slate-700 text-sm mb-3">₹{product.price}</p>
                                                            <p className="text-slate-500 text-sm leading-relaxed line-clamp-2">{product.description}</p>
                                                        </div>

                                                        {/* IMAGE & BUTTON */}
                                                        <div className="relative w-full sm:w-40 h-36 shrink-0">
                                                            <div className="w-full h-full rounded-xl overflow-hidden bg-slate-100">
                                                                {product.image ? (
                                                                    <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                                ) : (
                                                                    <div className="w-full h-full relative">
                                                                        <img src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop" alt="Placeholder" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-50 sepia-[.3]" />
                                                                        <div className="absolute inset-0 flex items-center justify-center text-white/80 drop-shadow-md">
                                                                            <Utensils size={28} />
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 shadow-lg rounded-lg bg-white min-w-[90px] md:min-w-[100px]">
                                                                {!isOpen || !product.isAvailable ? (
                                                                    <button disabled className="w-full px-3 py-1.5 md:px-4 md:py-2 text-slate-400 font-bold text-[10px] md:text-xs uppercase cursor-not-allowed bg-slate-50 rounded-lg whitespace-nowrap">
                                                                        Unavailable
                                                                    </button>
                                                                ) : qty > 0 ? (
                                                                    <div className="flex items-center justify-between rounded-lg overflow-hidden border border-green-500 bg-white">
                                                                        <button
                                                                            onClick={() => updateQuantity(product._id, -1)}
                                                                            className="px-2 py-1 md:py-1.5 text-gray-500 hover:bg-gray-100 transition"
                                                                        >
                                                                            <Minus size={14} />
                                                                        </button>
                                                                        <span className="font-bold text-green-600 text-xs md:text-sm w-5 md:w-6 text-center">{qty}</span>
                                                                        <button
                                                                            onClick={() => addToCart(product, restaurant._id)}
                                                                            className="px-2 py-1 md:py-1.5 text-green-600 hover:bg-green-50 transition"
                                                                        >
                                                                            <Plus size={14} />
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => addToCart(product, restaurant._id)}
                                                                        className="w-full px-3 py-1.5 md:px-4 md:py-2 text-green-600 font-bold text-xs md:text-sm uppercase hover:bg-green-50 transition rounded-lg whitespace-nowrap"
                                                                    >
                                                                        ADD
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                        <hr className="my-8 border-slate-100" />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* FLOATING CART TAB (Bottom Right) */}
            {getCartCount() > 0 && (
                <button
                    onClick={() => setIsCartOpen(true)}
                    className="fixed bottom-8 right-8 z-50 bg-[#0F4C5C] text-white px-6 py-4 rounded-full shadow-2xl flex items-center gap-4 hover:scale-105 transition-all animate-in slide-in-from-bottom-5"
                >
                    <div className="flex flex-col items-start leading-none">
                        <span className="font-bold text-lg">{getCartCount()} ITEMS</span>
                        <span className="text-xs text-white/80">View Cart</span>
                    </div>
                    <ShoppingBag size={24} />
                </button>
            )}

        </div>
    );
}
