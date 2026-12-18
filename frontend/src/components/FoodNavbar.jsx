import { Link, useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiShoppingCart,
  FiUser,
  FiMapPin,
} from "react-icons/fi";



export default function FoodNavbar() {
  const navigate = useNavigate();

  const location = "Andheri West";
  const cartCount = 2;
  const isLoggedIn = false;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto h-14 px-4 flex items-center">

        <div className="flex items-center gap-10">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="Delivro Logo"
              className="w-8 h-8 sm:w-10 sm:h-10 object-contain shrink-0 group-hover:rotate-[360deg] transition-transform duration-700 drop-shadow-sm"
            />
          </Link>

          <button
            className="hidden md:flex items-center gap-2.5
             px-5 py-2
             rounded-full
             bg-gray-100
             hover:bg-gray-200
             transition-colors duration-200"
          >
            <FiMapPin size={16} className="text-[#0F4C5C]" />
            <span className="text-sm font-medium text-gray-700">
              Delivering to{" "}
              <span className="font-semibold text-[#0F4C5C]">
                {location}
              </span>
            </span>
          </button>
        </div>

        <div className="ml-auto flex items-center gap-4">

          <button
            onClick={() => navigate("/search")}
            className="flex items-center gap-1.5 
                   text-gray-700 hover:text-[#0F4C5C] 
                   text-sm font-medium transition"
          >
            <FiSearch size={18} />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            onClick={() => navigate("/cart")}
            className="relative flex items-center gap-1.5 
                   text-gray-700 hover:text-[#0F4C5C] 
                   text-sm font-medium transition"
          >
            <FiShoppingCart size={18} />
            <span className="hidden sm:inline">Cart</span>

            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 
                           h-4 min-w-[16px] px-1
                           bg-[#0F4C5C] text-white text-[10px]
                           rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          {!isLoggedIn ? (
            <>
              <Link
                to="/login"
                className="hidden sm:inline text-sm font-medium 
                       text-gray-700 hover:text-[#0F4C5C]"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="bg-[#0F4C5C] text-white 
                       px-3 py-1.5 rounded-full 
                       text-sm font-semibold 
                       hover:bg-[#0c3d4b] transition"
              >
                Sign up
              </Link>
            </>
          ) : (
            <button className="flex items-center gap-1.5 
                           text-gray-700 hover:text-[#0F4C5C]">
              <FiUser size={18} />
              <span className="hidden sm:inline text-sm">Profile</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}