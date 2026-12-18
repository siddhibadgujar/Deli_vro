import { useNavigate } from "react-router-dom";
import { MdRamenDining, MdRestaurant } from "react-icons/md";

export default function ModeCard() {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center mb-12">

      {/* FOOD DELIVERY */}
      <button
        onClick={() => navigate("/food")}
        className="
          flex items-center gap-3
          px-8 py-4
          rounded-full
          min-w-[200px] justify-center
          bg-[#0F4C5C]
          text-white font-semibold
          shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_10px_25px_rgba(15,76,92,0.35)]
          transition-all duration-300 ease-out
          hover:scale-105 hover:brightness-110
          focus:outline-none focus:ring-2 focus:ring-[#3ECF8E]/60
        "
      >
        <MdRamenDining className="text-xl" />
        Food Delivery
      </button>
    </div>
  );
}