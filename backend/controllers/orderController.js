import Order from "../models/Order.js";
import Restaurant from "../models/Restaurant.js";
import Product from "../models/Product.js";

// @desc    Get owner's restaurant orders
// @route   GET /api/orders
// @access  Private (Owner)
export const getOrders = async (req, res) => {
    try {
        const restaurant = await Restaurant.findOne({ owner: req.user._id });
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        const orders = await Order.find({ restaurant: restaurant._id })
            .populate("items.product", "name price image")
            .populate("user", "name email phone")
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        console.error("GET ORDERS ERROR", error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Private (Owner)
export const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ["Placed", "Preparing", "Out_for_Delivery", "Delivered", "Cancelled"];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        const restaurant = await Restaurant.findOne({ owner: req.user._id });
        if (!restaurant || order.restaurant.toString() !== restaurant._id.toString()) {
            return res.status(401).json({ message: "Not authorized" });
        }

        order.status = status;
        await order.save();

        if (req.io) {
            const populatedOrder = await Order.findById(order._id)
                .populate("items.product", "name price image")
                .populate("user", "name email phone");

            req.io.to(order.restaurant.toString()).emit("order_status_updated", populatedOrder);
            req.io.to(order.user.toString()).emit("my_order_status_updated", populatedOrder);
        }

        res.json(order);
    } catch (error) {
        console.error("UPDATE ORDER ERROR", error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get logged in user's orders
// @route   GET /api/orders/user
// @access  Private
export const getUserOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .populate("restaurant", "name image area city")
            .populate("items.product", "name price image")
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        console.error("GET USER ORDERS ERROR", error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
// CREATE ORDER (SECURE VERSION)
export const createOrder = async (req, res) => {
    try {
        const { items, deliveryAddress, restaurantId, paymentStatus, paymentMethod, transactionId, deliveryFee } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: "No order items" });
        }

        // Verify restaurant
        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        // Prevent duplicate orders for same payment transaction (idempotency)
        if (transactionId) {
            const existing = await Order.findOne({ transactionId });
            if (existing) {
                return res.status(409).json({ message: "Order with this transaction already exists", order: existing });
            }
        }

        let calculatedTotal = 0;
        const orderItems = [];
        const parsedDeliveryFee = Number(deliveryFee) || 0;

        for (const item of items) {
            const product = await Product.findById(item.product);

            if (!product) {
                return res.status(404).json({ message: "Product not found" });
            }

            if (product.restaurant.toString() !== restaurantId) {
                return res.status(400).json({ message: "Invalid product for this restaurant" });
            }

            const quantity = Number(item.quantity);

            if (quantity < 1) {
                return res.status(400).json({ message: "Invalid quantity" });
            }

            const itemTotal = product.price * quantity;
            calculatedTotal += itemTotal;

            orderItems.push({
                product: product._id,
                name: product.name,     // snapshot
                price: product.price,   // snapshot
                quantity,
            });
        }

        // If paymentStatus indicates Paid and there's a transactionId, verify with Stripe
        if (paymentStatus === "Paid" && transactionId) {
            try {
                const Stripe = (await import('stripe')).default;
                if (!process.env.STRIPE_SECRET_KEY) {
                    console.warn("STRIPE_SECRET_KEY missing; cannot verify payment intent");
                    return res.status(500).json({ message: "Payment verification unavailable" });
                }
                const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
                const pi = await stripe.paymentIntents.retrieve(transactionId);
                if (!pi || pi.status !== 'succeeded') {
                    return res.status(400).json({ message: "Payment not completed" });
                }

                const expectedAmount = Math.round((calculatedTotal + parsedDeliveryFee) * 100);
                if (pi.amount !== expectedAmount) {
                    return res.status(400).json({ message: "Payment amount does not match order total" });
                }
            } catch (err) {
                console.error("Error verifying payment intent:", err);
                return res.status(500).json({ message: "Failed to verify payment intent" });
            }
        }

        const order = await Order.create({
            restaurant: restaurantId,
            user: req.user._id,
            items: orderItems,
            totalAmount: calculatedTotal + parsedDeliveryFee,
            deliveryAddress,
            paymentMethod: paymentMethod || "COD",
            paymentStatus: paymentStatus || "Pending",
            transactionId: transactionId || null,
            paymentIntentId: transactionId || null,
            isPaid: paymentStatus === "Paid",
            paidAt: paymentStatus === "Paid" ? new Date() : null,
            status: "Placed"
        });

        // 🟢 REAL-TIME EVENT
        // Emit specifically to the 'restaurantId' room
        if (req.io) {
            req.io.to(restaurantId.toString()).emit("new_order", order);
        }

        res.status(201).json(order);

    } catch (error) {
        console.error("CREATE ORDER ERROR:", error);
        res.status(500).json({ message: error.message });
    }
};
