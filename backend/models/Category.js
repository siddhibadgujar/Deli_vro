
import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Compound index to ensure unique category names per restaurant
categorySchema.index({ restaurant: 1, name: 1 }, { unique: true });

export default mongoose.model("Category", categorySchema);
