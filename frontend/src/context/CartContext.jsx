import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
    // Get current user info
    const getUserInfo = () => {
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            return user;
        } catch {
            return null;
        }
    };

    const [cartItems, setCartItems] = useState(() => {
        const user = getUserInfo();
        // Don't load cart for restaurant owners
        if (user && user.role === "owner") {
            return [];
        }
        // Load cart specific to this user
        const cartKey = user ? `cart_${user._id}` : "cart_guest";
        const saved = localStorage.getItem(cartKey);
        return saved ? JSON.parse(saved) : [];
    });

    const [isCartOpen, setIsCartOpen] = useState(false);

    useEffect(() => {
        const user = getUserInfo();
        // Don't save cart for restaurant owners
        if (user && user.role === "owner") {
            return;
        }
        // Save cart specific to this user
        const cartKey = user ? `cart_${user._id}` : "cart_guest";
        localStorage.setItem(cartKey, JSON.stringify(cartItems));
    }, [cartItems]);

    const addToCart = (product, restaurantId) => {
        const user = getUserInfo();
        // Prevent restaurant owners from adding to cart
        if (user && user.role === "owner") {
            alert("Restaurant owners cannot place orders. Please use a customer account.");
            return;
        }

        setCartItems(prev => {
            // Check if adding from a different restaurant
            if (prev.length > 0 && prev[0].restaurantId !== restaurantId) {
                if (!window.confirm("Start a new basket? Adding items from a different restaurant will clear your current cart.")) {
                    return prev;
                }
                // Clear and add new
                return [{ ...product, quantity: 1, restaurantId }];
            }

            const existing = prev.find(item => item._id === product._id);
            if (existing) {
                return prev.map(item => item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [...prev, { ...product, quantity: 1, restaurantId }];
        });
        setIsCartOpen(true);
    };

    const removeFromCart = (productId) => {
        setCartItems(prev => prev.filter(item => item._id !== productId));
    };

    const updateQuantity = (productId, delta) => {
        setCartItems(prev => prev.map(item => {
            if (item._id === productId) {
                const newQty = item.quantity + delta;
                return newQty > 0 ? { ...item, quantity: newQty } : item;
            }
            return item;
        }));
    };

    const clearCart = () => setCartItems([]);

    const getCartTotal = () => {
        return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const getCartCount = () => {
        return cartItems.reduce((count, item) => count + item.quantity, 0);
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            isCartOpen,
            setIsCartOpen,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            getCartTotal,
            getCartCount
        }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
