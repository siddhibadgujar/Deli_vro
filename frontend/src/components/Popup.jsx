export default function Popup({ type, message, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">

        {/* ICON */}
        <div
          className={`w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center
          ${type === "success" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}
        >
          {type === "success" ? "✓" : "✕"}
        </div>

        {/* MESSAGE */}
        <h2 className="text-lg font-semibold text-slate-800 mb-2">
          {type === "success" ? "Success" : "Error"}
        </h2>

        <p className="text-slate-600 mb-6">{message}</p>

        {/* BUTTON */}
        <button
          onClick={onClose}
          className="px-6 py-2 rounded-xl bg-[#0F4C5C] text-white font-medium
                     hover:bg-[#0c3f4b] transition"
        >
          Okay
        </button>
      </div>
    </div>
  );
}