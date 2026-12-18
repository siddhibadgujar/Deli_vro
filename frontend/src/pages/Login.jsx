import API_BASE_URL from '../config';
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login failed");
        return;
      }

      // ✅ SAVE SESSION IN BROWSER VIA CONTEXT
      login(data.user, data.token);

      // ✅ REDIRECT WITHOUT RELOAD
      navigate("/");
    } catch {
      setError("Something went wrong");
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
        <h2 className="text-xl font-semibold text-center text-slate-800 mb-2">
          Welcome back
        </h2>
        <p className="text-center text-slate-500 mb-8">
          Log in to continue to Delivro
        </p>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Email Address
            </label>
            <input
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 
              focus:ring-2 focus:ring-[#0F4C5C] outline-none"
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

          {/* ERROR */}
          {error && <p className="text-sm text-red-600">{error}</p>}

          {/* SUBMIT */}
          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[#0F4C5C] text-white 
            font-semibold hover:bg-[#0c3f4b] transition"
          >
            Log in
          </button>
        </form>

        {/* FOOTER */}
        <p className="text-sm text-center text-slate-600 mt-6">
          Don’t have an account?{" "}
          <Link
            to="/signup"
            className="text-[#0F4C5C] font-medium hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}