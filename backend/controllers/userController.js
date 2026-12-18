import User from "../models/User.js";

// @desc    Add a new address
// @route   POST /api/users/address
// @access  Private
export const addAddress = async (req, res) => {
    try {
        const { type, flatNo, landmark, fullAddress, isDefault } = req.body;

        if (!flatNo || !fullAddress) {
            return res.status(400).json({ message: "Flat/House No and Full Address are required" });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const newAddress = {
            type: type || "Home",
            flatNo,
            landmark,
            fullAddress,
            isDefault: isDefault || false,
        };

        // If this is the first address, or isDefault is true, set others to non-default
        if (user.addresses.length === 0 || newAddress.isDefault) {
            newAddress.isDefault = true;
            user.addresses.forEach(addr => addr.isDefault = false);
        }

        user.addresses.push(newAddress);
        await user.save();

        res.status(201).json(user.addresses);
    } catch (error) {
        console.error("ADD ADDRESS ERROR:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get user addresses
// @route   GET /api/users/address
// @access  Private
export const getAddresses = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json(user.addresses);
    } catch (error) {
        console.error("GET ADDRESSES ERROR:", error);
        res.status(500).json({ message: "Server error" });
    }
};
