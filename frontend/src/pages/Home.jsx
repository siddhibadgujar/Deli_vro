import API_BASE_URL from '../config';
import Navbar from "../components/Navbar";

import WhatsOnYourMind from "../components/WhatsOnYourMind";

import LocationBar from "../components/LocationBar";
import ModeCard from "../components/ModeCard";
import RestaurantCard from "../components/RestaurantCard";
import Footer from "../components/Footer";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Store, PlusCircle } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";

export default function Home() {
  const navigate = useNavigate();

  const [user] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [token] = useState(() => localStorage.getItem("token"));

  const [myRestaurant, setMyRestaurant] = useState("loading");
  const [loadingRestaurant, setLoadingRestaurant] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [userLocation, setUserLocation] = useState({ lat: null, lng: null });
  const [restaurants, setRestaurants] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const { scrollY } = useScroll();
  const burgerY = useTransform(scrollY, [0, 600], [0, -120]);
  const burgerX = useTransform(scrollY, [0, 600], [0, -60]);
  const tacoY = useTransform(scrollY, [0, 600], [0, -160]);
  const tacoX = useTransform(scrollY, [0, 600], [0, 80]);
  const pizzaY = useTransform(scrollY, [0, 600], [0, -80]);
  const pizzaX = useTransform(scrollY, [0, 600], [0, -40]);

  // Fetch restaurants based on search or location
  useEffect(() => {
    if (user && user.role === "restaurant") return;

    setIsLoading(true);
    let url = `${API_BASE_URL}/api/restaurants?`;
    if (searchQuery) url += `search=${searchQuery}&`;
    if (userLocation.lat && userLocation.lng) {
      url += `lat=${userLocation.lat}&lng=${userLocation.lng}&`;
    }

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRestaurants(data);
      })
      .catch((err) => console.error("Error fetching restaurants:", err))
      .finally(() => setIsLoading(false));
  }, [searchQuery, userLocation, user?.role]);

  // Check if restaurant already exists
  useEffect(() => {
    if (user?.role === "restaurant" && token) {
      fetch(`${API_BASE_URL}/api/restaurants/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          console.log("✅ MY RESTAURANT API:", data);

          if (data && data._id) {
            setMyRestaurant(data);   // restaurant exists
          } else {
            setMyRestaurant(null);   // not created yet
          }
        })
        .catch((err) => {
          console.error("❌ FETCH MY RESTAURANT ERROR", err);
          setMyRestaurant(null);
        });
    }
  }, [user?.role, token]);

  return (
    <div className="overflow-x-hidden w-full">
      <Navbar />

      {/* HERO SECTION - PREMIUM MESH GRADIENT */}
      <section
        className="relative min-h-screen w-full flex items-center justify-center bg-[#F0FDFA] overflow-hidden"
      >
        {/* MESH GRADIENT LAYERS */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_0%_0%,_rgba(13,148,136,0.28),_transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_100%_0%,_rgba(255,228,230,0.60),_transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_100%,_rgba(13,148,136,0.18),_transparent)]" />

        {/* RADIAL GLOW BEHIND TEXT */}
        <div
          className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[460px] sm:w-[720px] sm:h-[640px] rounded-full pointer-events-none z-0"
          style={{ background: "radial-gradient(circle, rgba(255,255,255,0.94) 0%, rgba(240,253,250,0.55) 55%, transparent 80%)" }}
        />

        {/* 3D FLOATING ASSETS WITH FRAMER MOTION (PARALLAX + FLOAT) */}
        <div className="absolute inset-0 w-full h-full pointer-events-none z-10">

          {/* BURGER */}
          <motion.div style={{ y: burgerY, x: burgerX }} className="absolute top-[8%] left-[2%] sm:top-[10%] sm:left-[8%] md:top-[12%] md:left-[10%]">
            <motion.img
              src="/assets/burger-3d.png"
              alt="Burger 3D"
              initial={{ scale: 0.8, opacity: 0, rotate: -20 }}
              animate={{
                scale: 1,
                opacity: 1,
                rotate: -12,
                y: [0, -22, 0]
              }}
              transition={{
                scale: { delay: 0.2, duration: 0.6 },
                opacity: { delay: 0.2, duration: 0.6 },
                rotate: { delay: 0.2, duration: 0.6 },
                y: { duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }
              }}
              className="w-24 sm:w-32 md:w-48 xl:w-56 drop-shadow-2xl"
            />
          </motion.div>

          {/* TACO */}
          <motion.div style={{ y: tacoY, x: tacoX }} className="absolute top-[12%] right-[2%] sm:top-[15%] sm:right-[5%] md:top-[16%] md:right-[8%]">
            <motion.img
              src="/assets/taco-3d.png"
              alt="Taco 3D"
              initial={{ scale: 0.8, opacity: 0, rotate: 25 }}
              animate={{
                scale: 1,
                opacity: 1,
                rotate: 15,
                y: [0, -28, 0]
              }}
              transition={{
                scale: { delay: 0.4, duration: 0.6 },
                opacity: { delay: 0.4, duration: 0.6 },
                rotate: { delay: 0.4, duration: 0.6 },
                y: { duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 1 }
              }}
              className="w-24 sm:w-32 md:w-44 xl:w-52 drop-shadow-2xl"
            />
          </motion.div>

          {/* PIZZA — bottom-left */}
          <motion.div
            style={{ y: pizzaY, x: pizzaX }}
            className="absolute bottom-[14%] left-[3%] sm:bottom-[18%] sm:left-[8%] md:bottom-[20%] md:left-[12%]"
          >
            <motion.img
              src="/assets/pizza-3d.png"
              alt="Pizza 3D"
              initial={{ scale: 0.7, opacity: 0, rotate: -18 }}
              animate={{ scale: 1, opacity: 1, rotate: -6, y: [0, -20, 0] }}
              transition={{
                scale: { delay: 0.5, duration: 0.7, ease: "backOut" },
                opacity: { delay: 0.5, duration: 0.6 },
                rotate: { delay: 0.5, duration: 0.7 },
                y: { duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.2 }
              }}
              className="w-24 sm:w-32 md:w-44 xl:w-52 drop-shadow-[0_24px_48px_rgba(13,148,136,0.2)]"
            />
          </motion.div>

        </div>

        {/* HERO CONTENT */}
        <div className="relative z-30 flex flex-col items-center text-center px-4 sm:px-6 w-full py-32">

          {/* BADGE */}
          <motion.div
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="mb-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-700 text-sm font-semibold tracking-wide"
          >
            🍽️ Fresh &bull; Fast &bull; Flavourful
          </motion.div>

          {/* GIANT WORDMARK */}
          <motion.div
            initial={{ y: 30, opacity: 0, scale: 0.93 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.05, ease: "backOut" }}
          >
            <h1
              className="font-black tracking-tight leading-none select-none"
              style={{
                fontSize: "clamp(3.5rem, 14vw, 9rem)",
                background: "linear-gradient(135deg, #0D9488 0%, #0f766e 38%, #134e4a 70%, #0D9488 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                filter: "drop-shadow(0 4px 24px rgba(13,148,136,0.3))"
              }}
            >
              Delivro
            </h1>
          </motion.div>

          {/* SUBHEADING */}
          <motion.p
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 text-xl sm:text-2xl md:text-3xl font-semibold text-slate-700 tracking-tight"
          >
            Meals <span className="text-teal-600">delivered</span> with care.
          </motion.p>

          {/* BODY COPY */}
          <motion.p
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-3 max-w-lg text-base sm:text-lg text-slate-500"
          >
            Your favourite restaurants, freshly prepared and brought straight to your doorstep.
          </motion.p>

          {/* NORMAL USERS */}
          {(!user || user.role === "user") && (
            <>
              <motion.div
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="mt-10 w-full max-w-2xl px-4 sm:px-0"
              >
                <LocationBar
                  onLocationDetect={setUserLocation}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                />
              </motion.div>
              <motion.div
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="mt-10 mb-4 relative z-30"
              >
                <ModeCard />
              </motion.div>
            </>
          )}

          {/* RESTAURANT OWNER — LOADING */}
          {user?.role === "restaurant" && myRestaurant === "loading" && (
            <p className="mt-12 text-slate-500 text-sm animate-pulse">Checking your restaurant…</p>
          )}

          {/* RESTAURANT OWNER — NO RESTAURANT */}
          {user?.role === "restaurant" && myRestaurant === null && (
            <motion.button
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              onClick={() => navigate("/add-restaurant")}
              className="mt-12 mb-10 flex items-center gap-3 px-9 py-4 rounded-full bg-[#0D9488] text-white font-semibold hover:bg-teal-700 transition shadow-lg shadow-teal-500/30 relative z-30"
            >
              🍽️ List Your Restaurant on Delivro
            </motion.button>
          )}

          {/* RESTAURANT OWNER — HAS RESTAURANT */}
          {user?.role === "restaurant" && myRestaurant && myRestaurant !== "loading" && (
            <motion.button
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              onClick={() => navigate("/dashboard")}
              className="mt-12 mb-10 flex items-center gap-3 px-10 py-4 rounded-full bg-gradient-to-r from-[#0D9488] to-emerald-500 text-white font-bold hover:brightness-110 transition shadow-lg shadow-teal-500/30 relative z-30"
            >
              🚀 Manage Your Restaurant
            </motion.button>
          )}
        </div>
      </section>

      {/* TRENDING RESTAURANTS */}
      <motion.section
        initial={{ y: 40, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.6 }}
        className="py-12 px-4 md:px-8 bg-white"
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-6">
            {searchQuery || userLocation.lat ? "Search Results" : "Trending Restaurants"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-2 w-full">

            {/* SKELETON LOADERS */}
            {isLoading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-md animate-pulse">
                  <div className="h-40 bg-slate-200"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-5 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                    <div className="h-3 bg-slate-200 rounded w-1/3"></div>
                  </div>
                </div>
              ))
            ) : restaurants.length > 0 ? (
              restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant._id} restaurant={restaurant} />
              ))
            ) : (
              <p className="text-slate-500 text-lg w-full text-center py-10 col-span-full">No restaurants found in this area.</p>
            )}
          </div>
        </div>
      </motion.section>

      {/* POPULAR CATEGORIES (WHATS ON YOUR MIND) */}
      <div className="bg-slate-50 py-8">
        <div className="max-w-7xl mx-auto">
          <WhatsOnYourMind />
        </div>
      </div>

      {/* WHY CHOOSE DELIVRO */}
      <motion.section
        initial={{ y: 40, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.6 }}
        className="py-12 px-4 md:px-8 bg-white"
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-8 text-center">Why Choose Delivro</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition">
              <div className="w-full h-40 mb-6 rounded-xl overflow-hidden">
                <img src="https://images.unsplash.com/photo-1544148103-0773bf10d330?q=80&w=800&auto=format&fit=crop" alt="Wide Selection" className="w-full h-full object-cover hover:scale-105 transition duration-500" />
              </div>
              <h3 className="font-bold text-xl mb-2">Wide Selection</h3>
              <p className="text-slate-600">Choose from hundreds of restaurants in your area</p>
            </div>
            <div className="text-center p-6 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition">
              <div className="w-full h-40 mb-6 rounded-xl overflow-hidden">
                <img src="https://images.unsplash.com/photo-1526367790999-0150786686a2?q=80&w=800&auto=format&fit=crop" alt="Fast Delivery" className="w-full h-full object-cover hover:scale-105 transition duration-500" />
              </div>
              <h3 className="font-bold text-xl mb-2">Fast Delivery</h3>
              <p className="text-slate-600">Get your food delivered in 30 minutes or less</p>
            </div>
            <div className="text-center p-6 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition">
              <div className="w-full h-40 mb-6 rounded-xl overflow-hidden">
                <img src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop" alt="Quality Assured" className="w-full h-full object-cover hover:scale-105 transition duration-500" />
              </div>
              <h3 className="font-bold text-xl mb-2">Quality Assured</h3>
              <p className="text-slate-600">Fresh ingredients and top-rated restaurants only</p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* TESTIMONIALS */}
      <section className="py-12 px-4 md:px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-8 text-center">What Our Customers Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "Sarah Johnson", review: "Best food delivery service! Always on time and fresh." },
              { name: "Mike Chen", review: "Love the variety of restaurants. My go-to app for ordering food." },
              { name: "Emily Davis", review: "Super fast delivery and great customer service. Highly recommend!" }
            ].map((testimonial, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-yellow-400">⭐</span>
                  ))}
                </div>
                <p className="text-slate-600 mb-4">"{testimonial.review}"</p>
                <p className="font-semibold text-slate-800">{testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}