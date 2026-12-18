import { Link, useNavigate, useLocation } from "react-router-dom";
import { Search, ShoppingBag, User, LogOut, Menu as MenuIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";


export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, token, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { getCartCount, setIsCartOpen } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/food?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Check if we are on a page where search should be visible (e.g. /food or /search)
  // For now, let's keep it visible on most pages except maybe home if strictly requested, 
  // but the prompt said "Search bar (center on food pages only)". 
  // Let's check path.
  const isFoodPage = location.pathname.startsWith("/food") || location.pathname.startsWith("/restaurant") || location.pathname.startsWith("/search");

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? "backdrop-blur-md bg-white/70 shadow-sm border-b border-gray-100/50" : "bg-white border-b border-gray-100"}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between gap-4 md:gap-8">

        {/* LOGO (LEFT) */}
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/delivro-logo.png"
            alt="Delivro"
            className="h-10 w-auto object-contain hover:rotate-[360deg] transition-transform duration-700 max-w-none drop-shadow-sm"
          />
        </Link>

        {/* SEARCH BAR (CENTER - Conditionally rendered) */}
        <div className="flex-1 max-w-2xl flex justify-center">
          {isFoodPage && (
            <form onSubmit={handleSearch} className="hidden md:flex w-full max-w-lg relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for restaurants, cuisines..."
                className="w-full pl-12 pr-4 py-2.5 bg-white/30 backdrop-blur-xl border border-teal-500/20 rounded-full outline-none focus:ring-2 focus:ring-teal-500/30 transition text-sm text-gray-700 placeholder-gray-500 shadow-sm"
              />
            </form>
          )}
        </div>

        {/* RIGHT SIDE ACTIONS */}
        <div className="flex items-center gap-4">
          {/* Cart Icon */}
          {token && (
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 hover:bg-gray-100 rounded-full transition"
            >
              <ShoppingBag size={24} className="text-gray-700" />
              {getCartCount() > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#0F4C5C] text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {getCartCount()}
                </span>
              )}
            </button>
          )}

          {/* User Action */}
          <div className="relative">
            {token && user ? (
              <>
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-100 rounded-full transition border border-gray-200"
                >
                  <div className="w-8 h-8 rounded-full bg-[#0F4C5C] text-white flex items-center justify-center font-bold text-sm shadow-sm">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline font-medium text-sm text-gray-700 max-w-[100px] truncate">
                    Hi, {user.name?.split(' ')[0]}
                  </span>
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2">
                    <Link
                      to={user?.role === "restaurant" ? "/dashboard" : "/user-dashboard"}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      View Dashboard
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setShowProfileMenu(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition text-left mt-1 border-t border-gray-100 pt-2"
                    >
                      <LogOut size={16} /> Log out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 px-5 py-2.5 bg-[#0F4C5C] text-white rounded-full font-medium shadow hover:bg-[#0c3f4b] transition"
              >
                <User size={18} />
                <span className="hidden sm:inline">Login / Sign up</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}