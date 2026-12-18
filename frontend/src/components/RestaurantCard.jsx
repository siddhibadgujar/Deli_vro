import { Link } from "react-router-dom";
import { Star } from "lucide-react";

export default function RestaurantCard({ restaurant }) {
  return (
    <Link
      to={`/restaurant/${restaurant._id}`}
      className={`
        group relative w-full bg-white rounded-xl overflow-hidden shadow-md 
        hover:shadow-2xl hover:shadow-teal-500/20 hover:scale-105 hover:-translate-y-2 transition-all duration-300
        flex flex-col h-full
        ${!restaurant.isOpen && "opacity-60 saturate-50"}
      `}
    >
      {/* 3D IMAGE CONTAINER */}
      <div className="aspect-video w-full overflow-hidden relative">
        <img
          src={restaurant.imageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600&auto=format&fit=crop'}
          alt={restaurant.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />

        {/* PREMIUM GRADIENT OVERLAY */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent opacity-80" />

        {/* CLOSED RED OVERLAY */}
        {!restaurant.isOpen && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-10">
            <span className="px-4 py-1.5 bg-red-600 outline outline-2 outline-white/20 text-white text-sm font-bold rounded-full uppercase tracking-widest shadow-2xl">
              Closed
            </span>
          </div>
        )}

        {/* BOTTOM LEFT: INFO PAIN OVER IMAGE */}
        <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end text-white z-10">
          <div className="pr-3">
            <h3 className="font-extrabold text-lg leading-tight mb-0.5 drop-shadow-lg truncate">
              {restaurant.name}
            </h3>
            <p className="text-xs text-slate-200 font-medium truncate drop-shadow-md">
              {restaurant.cuisines?.join(" • ")}
            </p>
          </div>

          <div className="flex gap-2 items-center">
            {/* FLOATING OWNER AVATAR */}
            {restaurant.owner && (
              <div
                className="w-8 h-8 rounded-full border border-white/40 shadow-lg overflow-hidden shrink-0 group/owner relative cursor-pointer bg-slate-200"
                title={`Managed by ${restaurant.owner.name || 'Owner'}`}
              >
                {restaurant.owner.photo ? (
                  <img src={restaurant.owner.photo} alt={restaurant.owner.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white font-bold text-xs">
                    {restaurant.owner.name ? restaurant.owner.name.charAt(0).toUpperCase() : 'O'}
                  </div>
                )}
              </div>
            )}

            {/* FLOATING RATING BADGE */}
            <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-xl border border-white/20 shadow-lg shrink-0">
              <span className="font-bold text-sm text-white">
                {restaurant.rating || "New"}
              </span>
              <Star size={14} fill="#fbbf24" stroke="#fbbf24" />
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM CARD WHITE CONTENT */}
      <div className="p-3 bg-white relative flex-1 flex flex-col justify-end">
        <div className="flex justify-between items-center text-xs font-medium text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="bg-slate-100 px-1.5 py-0.5 rounded-md text-slate-700">
              ⏱ {restaurant.basePrepTime || 30} mins
            </span>
            {restaurant.distance && (
              <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-md">
                📍 {(restaurant.distance / 1000).toFixed(1)} km
              </span>
            )}
          </div>
          <span className="text-slate-400">
            ₹{restaurant.costForTwo} for two
          </span>
        </div>
      </div>
    </Link>
  );
}