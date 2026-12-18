import API_BASE_URL from '../config';
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import RestaurantCard from "../components/RestaurantCard";

export default function RestaurantSection() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();

  const searchQuery = searchParams.get("search") || "";

  useEffect(() => {
    async function fetchRestaurants() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/restaurants`);
        const data = await res.json();
        setRestaurants(data);
      } catch (err) {
        console.error("Failed to fetch restaurants", err);
      } finally {
        setLoading(false);
      }
    }

    fetchRestaurants();
  }, []);

  // Filter restaurants based on search query
  const filteredRestaurants = restaurants.filter(restaurant => {
    if (!searchQuery) return true;

    const query = searchQuery.toLowerCase();
    const name = restaurant.name?.toLowerCase() || "";
    const cuisine = restaurant.cuisine?.toLowerCase() || "";
    const area = restaurant.area?.toLowerCase() || "";
    const city = restaurant.city?.toLowerCase() || "";

    return name.includes(query) ||
      cuisine.includes(query) ||
      area.includes(query) ||
      city.includes(query);
  });

  if (loading) {
    return (
      <p className="text-center mt-10 text-slate-600">
        Loading restaurants...
      </p>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 mt-12 mb-20">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">
          {searchQuery ? `Search results for "${searchQuery}"` : "Restaurants with online delivery"}
        </h2>
        {searchQuery && (
          <p className="text-slate-600">
            {filteredRestaurants.length} {filteredRestaurants.length === 1 ? 'restaurant' : 'restaurants'} found
          </p>
        )}
      </div>

      {filteredRestaurants.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-500 text-lg">
            {searchQuery ? `No restaurants found for "${searchQuery}"` : "No restaurants available right now."}
          </p>
          {searchQuery && (
            <p className="text-slate-400 text-sm mt-2">
              Try searching with different keywords
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRestaurants.map((restaurant) => (
            <RestaurantCard key={restaurant._id} restaurant={restaurant} />
          ))}
        </div>
      )}
    </section>
  );
}