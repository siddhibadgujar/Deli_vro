import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Restaurant from "../models/Restaurant.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

dotenv.config();

const TABS = ["Pizza", "Burgers", "Sushi", "Desserts", "Salads", "Drinks"];
const CITIES = ["Mumbai", "Navi Mumbai", "Thane"];
const AREAS = ["Bandra", "Andheri", "Vashi", "Nerul", "Powai", "Colaba"];

const RESTAURANT_TEMPLATES = [
    { name: "Spice Route", cuisines: ["North Indian", "Mughlai"], costForTwo: 800 },
    { name: "Pizza Paradise", cuisines: ["Italian", "Pizza"], costForTwo: 600 },
    { name: "Tokyo Drift Sushi", cuisines: ["Japanese", "Sushi"], costForTwo: 1200 },
    { name: "Burger Cartel", cuisines: ["American", "Burgers"], costForTwo: 500 },
    { name: "The Sweet Tooth", cuisines: ["Desserts", "Bakery"], costForTwo: 400 },
    { name: "Green Bowl Mix", cuisines: ["Healthy", "Salads"], costForTwo: 700 },
    { name: "Biryani Blues", cuisines: ["Biryani", "North Indian"], costForTwo: 900 },
    { name: "Pasta La Vista", cuisines: ["Italian", "Continental"], costForTwo: 800 },
    { name: "Wok This Way", cuisines: ["Chinese", "Asian"], costForTwo: 600 },
    { name: "Taco Fiesta", cuisines: ["Mexican"], costForTwo: 550 },
    { name: "Cafe Mocha", cuisines: ["Cafe", "Beverages"], costForTwo: 300 },
    { name: "Bombay Chaat House", cuisines: ["Street Food", "Snacks"], costForTwo: 200 },
    { name: "Kerala Kitchen", cuisines: ["South Indian"], costForTwo: 500 },
    { name: "Steak & Co", cuisines: ["Continental", "Steakhouse"], costForTwo: 1500 },
    { name: "The Vegan Spot", cuisines: ["Vegan", "Healthy"], costForTwo: 800 },
];

const ITEM_NAMES = {
    "Pizza": ["Margherita", "Pepperoni", "BBQ Chicken", "Veggie Supreme"],
    "Burgers": ["Classic Cheeseburger", "Spicy Chicken Burger", "Mushroom Bean Burger"],
    "Sushi": ["California Roll", "Spicy Tuna Roll", "Dragon Roll", "Veg Tempura Roll"],
    "Desserts": ["Chocolate Lava Cake", "Cheesecake", "Tiramisu", "Ice Cream Sundae"],
    "Salads": ["Caesar Salad", "Greek Salad", "Quinoa Bowl"],
    "Drinks": ["Mojito", "Iced Latte", "Mango Smoothie", "Coke"]
};

const seedDB = async () => {
    try {
        await connectDB();
        console.log("Connected to DB, clearing old data...");

        await Restaurant.deleteMany({});
        await Category.deleteMany({});
        await Product.deleteMany({});

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash("password123", salt);

        // Create a default test user
        let defaultUser = await User.findOne({ email: "user@test.com" });
        if (!defaultUser) {
            await User.create({
                name: "Test User",
                email: "user@test.com",
                password: hashedPassword,
                role: "user",
                addresses: [{
                    type: "Home",
                    flatNo: "A-501",
                    landmark: "Near City Mall",
                    fullAddress: "A-501, Sunrise Apartments, Andheri West, Mumbai, 400053",
                    isDefault: true
                }]
            });
        }

        console.log("Seeding Restaurants...");
        const createdRestaurants = [];

        for (let i = 0; i < RESTAURANT_TEMPLATES.length; i++) {
            const tmpl = RESTAURANT_TEMPLATES[i];
            const city = CITIES[Math.floor(Math.random() * CITIES.length)];
            const area = AREAS[Math.floor(Math.random() * AREAS.length)];

            // Generate realistic names and headshots
            const firstNames = ["Rahul", "Priya", "Amit", "Sneha", "Vikram", "Anjali", "Rohan", "Neha", "Karan", "Pooja", "Arjun", "Kavita", "Aditya", "Riya", "Sanjay"];
            const lastNames = ["Sharma", "Patel", "Singh", "Shah", "Kumar", "Desai", "Mehta", "Gupta", "Joshi", "Verma", "Rao", "Jain", "Bose", "Reddy", "Nair"];
            const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)];
            const randomLastName = lastNames[Math.floor(Math.random() * lastNames.length)];

            const ownerEmail = `owner${i}@seed.com`;
            let owner = await User.findOne({ email: ownerEmail });
            if (!owner) {
                owner = await User.create({
                    name: `${randomFirstName} ${randomLastName}`,
                    email: ownerEmail,
                    password: hashedPassword,
                    role: "restaurant",
                    phone: "9999999999",
                    photo: `https://source.unsplash.com/150x150/?portrait,face,indian,${randomFirstName.toLowerCase()}`,
                    addresses: [{
                        type: "Work",
                        flatNo: "Shop No. 12",
                        landmark: "Main Market",
                        fullAddress: `Shop No. 12, Main Market, ${area}, ${city}`,
                        isDefault: true
                    }]
                });
            }

            const restaurant = await Restaurant.create({
                owner: owner._id,
                name: tmpl.name,
                description: `Best ${tmpl.cuisines[0]} in ${area}, ${city}`,
                imageUrl: `https://source.unsplash.com/800x600/?${tmpl.cuisines[0].replace(' ', ',')},food`,
                mainImages: [
                    `https://source.unsplash.com/800x600/?${tmpl.cuisines[0].replace(' ', ',')},restaurant`,
                    `https://source.unsplash.com/800x600/?${tmpl.cuisines[0].replace(' ', ',')},dish`,
                    `https://source.unsplash.com/800x600/?${tmpl.cuisines[0].replace(' ', ',')},meal`,
                    `https://source.unsplash.com/800x600/?${tmpl.cuisines[0].replace(' ', ',')},dining`,
                ],
                location: {
                    type: 'Point',
                    coordinates: [
                        72.8777 + (Math.random() * 0.1 - 0.05), // roughly Mumbai longitude
                        19.0760 + (Math.random() * 0.1 - 0.05)  // roughly Mumbai latitude
                    ]
                },
                address: `123 Main St, ${area}`,
                area: area,
                city: city,
                zipCode: "400001",
                cuisines: tmpl.cuisines,
                costForTwo: tmpl.costForTwo,
                rating: (Math.random() * 1.5 + 3.5).toFixed(1), // 3.5 to 5.0
                basePrepTime: Math.floor(Math.random() * 20) + 15,
                deliveryRadiusKm: 5,
                phone: "9876543210",
                isOpen: true,
                isApproved: true
            });

            createdRestaurants.push(restaurant);

            // Create Categories & Menu Items for each restaurant
            const selectedTabs = TABS.sort(() => 0.5 - Math.random()).slice(0, 3);

            for (const tab of selectedTabs) {
                const category = await Category.create({
                    restaurant: restaurant._id,
                    name: tab,
                    description: `Delicious ${tab}`
                });

                const items = ITEM_NAMES[tab] || ["Generic Item"];
                for (const itemName of items) {
                    await Product.create({
                        restaurant: restaurant._id,
                        category: category._id,
                        name: itemName,
                        description: `A delicious serving of ${itemName}`,
                        price: Math.floor(Math.random() * 300) + 100,
                        image: `https://source.unsplash.com/400x300/?${itemName.replace(' ', ',')},food`,
                        isVeg: Math.random() > 0.3,
                        isBestSeller: Math.random() > 0.8,
                        isAvailable: true
                    });
                }
            }
        }

        console.log(`Successfully seeded ${createdRestaurants.length} restaurants with menus!`);
        process.exit();
    } catch (error) {
        console.error("Seeding error:", error);
        process.exit(1);
    }
};

seedDB();
