import SearchBar from "./SearchBar";
import ModeCard from "./ModeCard";

export default function HeroCenter() {
  return (
    <div className="relative z-10 flex flex-col items-center text-center">
      
      {/* LOGO */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-full bg-teal-800 flex items-center justify-center text-white text-xl">
          🍴
        </div>
        <span className="text-3xl font-extrabold text-teal-800">
          Delivro
        </span>
      </div>

      {/* HEADLINE */}
      <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-tight tracking-tight">
        Meals, delivered <br />
        <span className="text-mint-300">with care</span>
      </h1>

      {/* SUB-HEADLINE */}
      <p className="mt-4 max-w-xl text-lg text-white/90">
        Your favorite restaurants, brought to your door.
      </p>

      {/* SEARCH */}
      <SearchBar />

      {/* MODE CARDS */}
      <div className="mt-10">
        <ModeCard />
      </div>
    </div>
  );
}