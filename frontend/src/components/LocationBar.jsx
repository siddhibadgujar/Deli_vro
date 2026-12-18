import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MdLocationPin,
  MdMyLocation,
  MdSearch,
  MdHistory,
} from "react-icons/md";

export default function LocationBar({ onLocationDetect, searchQuery, setSearchQuery }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [locationText, setLocationText] = useState("");
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/food?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleFocus = () => {
    setShowDropdown(true);
  };

  const handleBlur = () => {
    // small delay so click works
    setTimeout(() => setShowDropdown(false), 150);
  };

  const handleUseCurrentLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          onLocationDetect({ lat, lng });

          try {
            // Reverse geocoding for UI polish
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const data = await res.json();
            const place = data.address?.city || data.address?.town || data.address?.village || data.address?.state || "Current Location";
            setLocationText(place);
          } catch (error) {
            console.error("Geocoding failed", error);
            setLocationText("Current Location");
          }

          setShowDropdown(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("Could not get your location. Please check browser permissions.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser");
    }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      {/* MAIN BAR */}
      <div
        className="
          flex flex-col sm:flex-row items-center
          w-full
          bg-white/10
          backdrop-blur-md
          border border-white/20
          rounded-2xl sm:rounded-full
          shadow-xl
          p-3 sm:py-0 sm:px-5
          gap-2 sm:gap-0
          sm:h-16
        "
      >
        {/* TOP ROW (MOBILE) / LEFT SECTION (DESKTOP) */}
        <div className="flex items-center w-full sm:w-auto flex-1 h-10 sm:h-auto">
          {/* LEFT ICON */}
          <MdLocationPin className="text-emerald-400 text-2xl mr-2 sm:mr-3 shrink-0" />

          {/* LOCATION INPUT */}
          <input
            type="text"
            value={locationText}
            onChange={(e) => setLocationText(e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder="Delivery location..."
            className="
              flex-1
              bg-transparent
              outline-none
              text-white
              placeholder:text-slate-300
              text-base
              min-w-0
            "
          />

          {/* LOCATE ME BUTTON */}
          <button
            type="button"
            onMouseDown={handleUseCurrentLocation}
            className="
              flex items-center gap-1
              text-emerald-300
              font-medium text-sm
              hover:text-emerald-200 transition-colors
              shrink-0
              pl-2
            "
          >
            <MdMyLocation className="text-lg" />
            <span className="hidden sm:inline">Locate me</span>
          </button>
        </div>

        {/* DIVIDER */}
        <div className="hidden sm:block h-8 w-px bg-white/20 mx-3"></div>
        <div className="sm:hidden w-full h-px bg-white/20 my-1"></div>

        {/* BOTTOM ROW (MOBILE) / RIGHT SECTION (DESKTOP) */}
        <form onSubmit={handleSearchSubmit} className="flex items-center w-full sm:w-auto flex-[1.5] h-10 sm:h-auto">
          {/* SEARCH ICON */}
          <MdSearch className="text-slate-300 text-2xl mr-2 shrink-0" />

          {/* KEYWORD INPUT */}
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search restaurants or cuisines..."
            className="
              flex-1
              bg-transparent
              outline-none
              text-white
              placeholder:text-slate-300
              text-base
              min-w-0
            "
          />
        </form>

        {/* Removed redundant right action group as it's merged above */}
      </div>

      {/* DROPDOWN */}
      {showDropdown && (
        <div
          className="
            absolute left-0 right-0
            mt-2
            bg-white
            rounded-xl
            shadow-xl
            overflow-hidden
            z-20
          "
        >
          {/* USE CURRENT LOCATION */}
          <div
            onMouseDown={handleUseCurrentLocation}
            className="
              flex items-center gap-3
              px-5 py-4
              cursor-pointer
              hover:bg-teal-50
            "
          >
            <MdMyLocation className="text-teal-600 text-xl" />
            <span className="text-slate-800 font-medium">
              Use current location
            </span>
          </div>

          {/* RECENT SEARCHES */}
          <div className="border-t border-gray-100">
            {["Andheri West", "Bandra East", "Powai"].map((place) => (
              <div
                key={place}
                onMouseDown={() => setLocationText(place)}
                className="
                  flex items-center gap-3
                  px-5 py-4
                  cursor-pointer
                  hover:bg-gray-100
                "
              >
                <MdHistory className="text-gray-400 text-lg" />
                <span className="text-slate-700">{place}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}