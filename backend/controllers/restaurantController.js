import Restaurant from "../models/Restaurant.js";
import cloudinary from "../config/cloudinary.js";

// CREATE
export const createRestaurant = async (req, res) => {
  try {
    if (req.user.role !== "restaurant") {
      return res.status(403).json({
        message: "Only restaurant owners can create restaurants",
      });
    }

    const existing = await Restaurant.findOne({ owner: req.user._id });
    if (existing) {
      return res.status(400).json({
        message: "You already have a restaurant",
      });
    }

    const {
      name,
      description,
      phone,
      city,
      area,
      address,
      cuisines,
      costForTwo,
      basePrepTime,
      deliveryRadiusKm,
      lat,
      lng,
    } = req.body;

    if (
      !name ||
      !phone ||
      !city ||
      !area ||
      !address ||
      !cuisines ||
      !costForTwo ||
      !basePrepTime ||
      !deliveryRadiusKm ||
      !lat ||
      !lng ||
      !req.file
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const uploadResult = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
      { folder: "delivro/restaurants" }
    );

    const restaurant = await Restaurant.create({
      owner: req.user._id,
      name,
      description,
      phone,
      city,
      area,
      address,
      cuisines: cuisines.split(",").map((c) => c.trim()),
      costForTwo,
      basePrepTime,
      deliveryRadiusKm,
      location: {
        type: "Point",
        coordinates: [parseFloat(lng), parseFloat(lat)],
      },
      imageUrl: uploadResult.secure_url,
    });

    res.status(201).json(restaurant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// GET MY RESTAURANT
export const getMyRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({
      owner: req.user._id,
    }).populate("owner", "name photo");

    res.status(200).json(restaurant || null);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


// GET ALL
export const getRestaurants = async (req, res) => {
  try {
    const { city, area, lat, lng, search } = req.query;

    let pipeline = [];

    // 1. Setup Match Filters (for static fields)
    const matchFilter = {};
    if (city) matchFilter.city = new RegExp(`^${city}$`, "i");
    if (area) matchFilter.area = new RegExp(`^${area}$`, "i");

    if (search) {
      matchFilter.$or = [
        { name: { $regex: search, $options: "i" } },
        { cuisines: { $regex: search, $options: "i" } },
      ];
    }

    // 2. Add Geolocation Stage if lat/lng are provided
    if (lat && lng) {
      pipeline.push({
        $geoNear: {
          near: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          distanceField: "distance", // creates a new 'distance' field (in meters)
          spherical: true,
          query: matchFilter // pass other filters into the geoNear query
        },
      });
      // Sort: First by open status (true/1 before false/0 when descending), then by distance ascending
      pipeline.push({
        $sort: { isOpen: -1, distance: 1 }
      });
    } else {
      // If no location, just use a normal $match
      if (Object.keys(matchFilter).length > 0) {
        pipeline.push({ $match: matchFilter });
      }
      // Default Sort: open ones first, newest first
      pipeline.push({
        $sort: { isOpen: -1, createdAt: -1 }
      });
    }

    // 3. Lookup Owner details
    pipeline.push({
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "owner"
      }
    });

    pipeline.push({
      $unwind: {
        path: "$owner",
        preserveNullAndEmptyArrays: true
      }
    });

    // Strip sensitive info from owner object
    pipeline.push({
      $project: {
        "owner.password": 0,
        "owner.email": 0,
        "owner.role": 0,
        "owner.addresses": 0,
        "owner.favorites": 0,
        "owner.createdAt": 0,
        "owner.updatedAt": 0,
        "owner.__v": 0
      }
    });

    const restaurants = await Restaurant.aggregate(pipeline);
    res.status(200).json(restaurants);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


// GET BY ID
export const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).populate("owner", "name photo");

    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    res.status(200).json(restaurant);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


// TOGGLE STATUS
export const updateRestaurantStatus = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });

    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    restaurant.isOpen = !restaurant.isOpen;
    await restaurant.save();

    res.status(200).json({ isOpen: restaurant.isOpen });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


// UPDATE DETAILS
export const updateRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({
      owner: req.user._id,
    });

    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    const {
      name,
      description,
      phone,
      city,
      area,
      address,
      cuisines,
      costForTwo,
      basePrepTime,
      deliveryRadiusKm,
      lat,
      lng,
    } = req.body;

    if (name !== undefined) restaurant.name = name;
    if (description !== undefined) restaurant.description = description;
    if (phone !== undefined) restaurant.phone = phone;
    if (city !== undefined) restaurant.city = city;
    if (area !== undefined) restaurant.area = area;
    if (address !== undefined) restaurant.address = address;
    if (costForTwo !== undefined) restaurant.costForTwo = costForTwo;
    if (basePrepTime !== undefined) restaurant.basePrepTime = basePrepTime;
    if (deliveryRadiusKm !== undefined) restaurant.deliveryRadiusKm = deliveryRadiusKm;

    if (lat !== undefined && lng !== undefined) {
      restaurant.location = {
        type: "Point",
        coordinates: [parseFloat(lng), parseFloat(lat)],
      };
    }

    if (cuisines !== undefined) {
      restaurant.cuisines =
        typeof cuisines === "string"
          ? cuisines.split(",").map((c) => c.trim())
          : cuisines;
    }

    if (req.file) {
      const uploadResult = await cloudinary.uploader.upload(
        `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
        { folder: "delivro/restaurants" }
      );
      restaurant.imageUrl = uploadResult.secure_url;
    }

    await restaurant.save();
    res.status(200).json(restaurant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};