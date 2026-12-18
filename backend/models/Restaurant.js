import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    // 🔑 OWNER
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true // one restaurant per owner (for now)
    },

    // 🏷️ BASIC INFO
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    imageUrl: { type: String }, // Primary Thumbnail
    mainImages: [{ type: String }], // Hero/Brand images (Max 4)
    isOpen: { type: Boolean, default: true },
    rating: { type: Number, default: 0 },
    openingTime: { type: String, default: "09:00" },
    closingTime: { type: String, default: "22:00" },

    phone: {
      type: String,
      required: true,
    },

    // 📍 LOCATION
    city: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    area: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    // 🍽️ CUISINES
    cuisines: {
      type: [String],
      required: true,
    },

    // 💰 BUSINESS DETAILS
    costForTwo: {
      type: Number,
      required: true,
    },

    // 🚚 DELIVERY LOGIC
    basePrepTime: {
      type: Number, // in minutes
      required: true,
    },

    deliveryRadiusKm: {
      type: Number,
      required: true,
    },

    // 📍 GEOJSON LOCATION
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true
      }
    },

    // 🖼️ IMAGE
    imageUrl: {
      type: String,
      required: true,
    },

    // 🟢 STATUS
    isOpen: {
      type: Boolean,
      default: true,
    },

    isVerified: {
      type: Boolean,
      default: false, // later admin can verify
    },
  },
  { timestamps: true }
);

restaurantSchema.index({ location: "2dsphere" });

export default mongoose.model("Restaurant", restaurantSchema);