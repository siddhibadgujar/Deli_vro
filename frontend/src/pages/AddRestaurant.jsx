import API_BASE_URL from '../config';
import { useState } from "react";
import Popup from "../components/Popup";
import { useNavigate } from "react-router-dom";

export default function AddRestaurant() {
  const navigate = useNavigate();
  const [user] = useState(() => JSON.parse(localStorage.getItem("user")));

  const [showPopup, setShowPopup] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    phone: "",
    city: "",
    area: "",
    address: "",
    cuisines: "",
    costForTwo: "",
    basePrepTime: "",
    deliveryRadiusKm: "",
    image: null,
  });

  // 🔐 Role protection
  if (!user || user.role !== "restaurant") {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-semibold text-slate-700">
        You are not authorized to add a restaurant
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const requiredFields = [
      "name",
      "phone",
      "city",
      "area",
      "address",
      "cuisines",
      "costForTwo",
      "basePrepTime",
      "deliveryRadiusKm",
      "image",
    ];

    for (let field of requiredFields) {
      if (!formData[field]) {
        setShowPopup({
          type: "error",
          message: "Please fill all required fields",
        });
        return;
      }
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setShowPopup({
          type: "error",
          message: "You must be logged in",
        });
        return;
      }

      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      // Add default dummy coordinates since backend requires lat/lng
      data.append("lat", "19.0760");
      data.append("lng", "72.8777");

      const res = await fetch(`${API_BASE_URL}/api/restaurants`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: data,
      });

      const result = await res.json();

      if (!res.ok) {
        setShowPopup({
          type: "error",
          message: result.message || "Failed to add restaurant",
        });
        return;
      }

      setShowPopup({
        type: "success",
        message: "Restaurant listed successfully 🎉",
      });

      const storedUser = JSON.parse(localStorage.getItem("user"));
      if (storedUser) {
        localStorage.setItem(
          "user",
          JSON.stringify({
            ...storedUser,
            restaurantId: result._id,
          })
        );
      }

    } catch (error) {
      setShowPopup({
        type: "error",
        message: "Something went wrong. Please try again.",
      });
    }
  };

  const inputStyle = `
    w-full h-12 px-4 rounded-2xl
    bg-slate-50 border border-slate-200
    text-slate-800 placeholder-slate-400
    transition hover:border-[#0F4C5C]/60
    focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]
  `;

  return (
    <div className="min-h-screen bg-slate-100 py-12 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl p-8">

        <h1 className="text-3xl font-extrabold text-[#0F4C5C] mb-2">
          Welcome! Let's set up your profile
        </h1>

        <p className="text-slate-600 mb-8">
          Please fill in all your restaurant details below to go live on Delivro.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">

          <input name="name" placeholder="Restaurant Name" className={inputStyle} onChange={handleChange} />
          <input name="phone" placeholder="Phone Number" className={inputStyle} onChange={handleChange} />
          <input name="address" placeholder="Complete Address" className={inputStyle} onChange={handleChange} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="city" placeholder="City" className={inputStyle} onChange={handleChange} />
            <input name="area" placeholder="Area / Locality" className={inputStyle} onChange={handleChange} />
          </div>

          <textarea
            name="description"
            placeholder="Short restaurant description"
            rows="3"
            className={`${inputStyle} h-auto resize-none`}
            onChange={handleChange}
          />

          <input
            name="cuisines"
            placeholder="Cuisines (comma separated)"
            className={inputStyle}
            onChange={handleChange}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="costForTwo" type="number" placeholder="Cost for Two (₹)" className={inputStyle} onChange={handleChange} />
            <input name="basePrepTime" type="number" placeholder="Prep Time (mins)" className={inputStyle} onChange={handleChange} />
          </div>

          <input
            name="deliveryRadiusKm"
            type="number"
            placeholder="Delivery Radius (km)"
            className={inputStyle}
            onChange={handleChange}
          />

          {/* IMAGE UPLOAD */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Restaurant Image
            </label>

            <label
              htmlFor="image"
              className="flex items-center justify-center h-40 border-2 border-dashed border-slate-300
                         rounded-2xl cursor-pointer bg-slate-50
                         hover:border-[#0F4C5C] transition"
            >
              <p className="text-slate-500">
                {formData.image ? formData.image.name : "Click to upload image"}
              </p>
            </label>

            <input
              id="image"
              type="file"
              name="image"
              hidden
              accept="image/*"
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-2xl bg-[#0F4C5C]
                       text-white font-semibold hover:bg-[#0c3f4b] transition"
          >
            Submit Restaurant
          </button>
        </form>
      </div>

      {showPopup && (
        <Popup
          type={showPopup.type}
          message={showPopup.message}
          onClose={() => {
            if (showPopup.type === "success") {
              window.location.href = "/";  // 🔥 Full reload fix
            } else {
              setShowPopup(null);
            }
          }}
        />
      )}
    </div>
  );
}
