import API_BASE_URL from '../config';
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function RestaurantDashboard() {
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

   useEffect(() => {
  async function fetchMyRestaurant() {
    try {
      const token = localStorage.getItem("token");

      console.log("🔐 TOKEN USED:", token);

      const res = await fetch(
        `${API_BASE_URL}/api/restaurants/my`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      console.log("🏪 MY RESTAURANT:", data);

      setRestaurant(data);
    } catch (err) {
      console.error("Dashboard fetch error", err);
    } finally {
      setLoading(false);
    }
  }

  fetchMyRestaurant();
}, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-lg font-medium">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-6 py-8">
      <div className="max-w-6xl mx-auto">

        {/* HEADER */}
        <div className="bg-white rounded-3xl shadow-lg p-6 mb-8 flex flex-col md:flex-row gap-6">

          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            className="w-full md:w-64 h-48 rounded-2xl object-cover"
          />

          <div className="flex-1">
            <h1 className="text-3xl font-extrabold text-[#0F4C5C]">
              {restaurant.name}
            </h1>

            <p className="text-slate-600 mt-2">
              {restaurant.cuisines.join(", ")}
            </p>

            <p className="text-slate-500 mt-1">
              📍 {restaurant.area}, {restaurant.city}
            </p>

            <div className="flex gap-4 mt-4 text-sm text-slate-600">
              <span>⏱️ Prep: {restaurant.basePrepTime} mins</span>
              <span>💰 ₹{restaurant.costForTwo} for two</span>
              <span>
                🟢 {restaurant.isOpen ? "Open" : "Closed"}
              </span>
            </div>
          </div>
        </div>

        {/* PLACEHOLDER TABS */}
        <div className="bg-white rounded-3xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            Dashboard
          </h2>
          <p className="text-slate-600">
            Menu, orders, analytics & updates coming next 🚀
          </p>
        </div>
      </div>
    </div>
  );
}