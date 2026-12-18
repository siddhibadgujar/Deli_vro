export default function SearchBar() {
  return (
    <div className="relative w-full">

      <div
        className="
          flex items-center
          rounded-full
          px-6 py-4
          bg-white/40
          backdrop-blur-md
          border border-white/40
          shadow-[0_10px_30px_rgba(0,0,0,0.25)]
        "
      >
        {/* INPUT */}
        <input
          type="text"
          placeholder="Enter your delivery location..."
          className="
            flex-1
            bg-transparent
            outline-none
            text-slate-800
            placeholder-slate-500
            text-base
          "
        />

        {/* ICON */}
        <span className="ml-3 text-slate-500 text-lg">
          🔍
        </span>
      </div>
    </div>
  );
}