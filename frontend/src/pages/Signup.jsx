import API_BASE_URL from '../config';
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user", // ✅ FIX: default role
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      console.log("ROLE FROM FRONTEND:", formData.role);
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Signup failed");
        return;
      }

      // ✅ AUTO LOGIN
      login(data.user, data.token);

      // 🚀 RESTAURANT OWNER SMART REDIRECT
      if (data.user.role === "restaurant") {
        navigate("/add-restaurant");
      } else {
        navigate("/");
      }

    } catch (error) {
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8">

        {/* LOGO */}
        <div className="flex justify-center mb-6">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#0F4C5C]">
            Delivr<span className="text-[#3ECF8E]">o</span>
          </h1>
        </div>

        {/* HEADING */}
        <h2 className="text-2xl font-semibold text-center text-slate-800 mb-2">
          {formData.role === "restaurant" ? "Partner with Delivro" : "Create your account"}
        </h2>
        <p className="text-center text-slate-500 mb-8 text-sm">
          {formData.role === "restaurant" ? "List your restaurant and reach thousands of customers" : "Join us to get your favorite meals delivered"}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* NAME */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 
              focus:ring-2 focus:ring-[#0F4C5C] outline-none"
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              placeholder="john@example.com"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 
              focus:ring-2 focus:ring-[#0F4C5C] outline-none"
            />
          </div>

          {/* ROLE */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Account Type
            </label>
            <div className="relative">
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="appearance-none w-full h-12 px-4 pr-10 rounded-xl 
                bg-slate-50 border border-slate-200 text-slate-700
                focus:ring-2 focus:ring-[#0F4C5C] outline-none cursor-pointer"
              >
                <option value="user">User — Order food</option>
                <option value="restaurant">
                  Restaurant Owner — Add restaurant
                </option>
              </select>

              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                <svg
                  className="w-4 h-4 text-[#0F4C5C]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* PASSWORD */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full h-12 px-4 pr-12 rounded-xl bg-slate-50 border border-slate-200 
                focus:ring-2 focus:ring-[#0F4C5C] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-4 flex items-center text-slate-500 hover:text-[#0F4C5C]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className="w-full h-12 px-4 pr-12 rounded-xl bg-slate-50 border border-slate-200 
                focus:ring-2 focus:ring-[#0F4C5C] outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute inset-y-0 right-4 flex items-center text-slate-500 hover:text-[#0F4C5C]"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* ERROR */}
          {error && <p className="text-sm text-red-600">{error}</p>}

          {/* SUBMIT */}
          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[#0F4C5C] text-white 
            font-semibold hover:bg-[#0c3f4b] transition"
          >
            {formData.role === "restaurant"
              ? "Create restaurant account"
              : "Create account"}
          </button>
        </form>

        {/* FOOTER */}
        <p className="text-sm text-center text-slate-600 mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-[#0F4C5C] font-medium hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}