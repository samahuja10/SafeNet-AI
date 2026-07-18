import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { validateLogin } from "../utils/validators";
import { useApp } from "../context/AppContext";

export default function Login() {
  const navigate = useNavigate();
  const { showToast } = useApp();

  const [form, setForm] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validateLogin(form);
    setErrors(validation);

    if (Object.keys(validation).length) return;

    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email: form.email,
          password: form.password,
        }
      );

      // Save JWT Token
      localStorage.setItem("token", data.token);

      // Save User Details
      localStorage.setItem("user", JSON.stringify(data.user));

      showToast("Login Successful");

      navigate("/dashboard");

    } catch (error) {
      showToast(
        error.response?.data?.message || "Invalid Email or Password",
        "error"
      );
    }
  };

  return (
    <section className="section py-16">
      <div className="glass mx-auto max-w-md rounded-3xl p-8">
        <h1 className="text-3xl font-bold">Login</h1>

        <p className="mt-2 text-slate-400">
          Secure access to your public safety workspace.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">

          <div>
            <input
              name="email"
              type="email"
              placeholder="Email"
              className="input"
              value={form.email}
              onChange={handleChange}
            />

            {errors.email && (
              <p className="mt-1 text-sm text-red-400">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <input
              name="password"
              type="password"
              placeholder="Password"
              className="input"
              value={form.password}
              onChange={handleChange}
            />

            {errors.password && (
              <p className="mt-1 text-sm text-red-400">
                {errors.password}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between text-sm">

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="remember"
                checked={form.remember}
                onChange={handleChange}
              />
              Remember Me
            </label>

            <Link
              to="/forgot-password"
              className="text-blue-400"
            >
              Forgot Password?
            </Link>

          </div>

          <button
            type="submit"
            className="btn-primary w-full"
          >
            Login
          </button>

          <button
            type="button"
            className="btn-secondary w-full"
            onClick={() =>
              showToast("Google Login Coming Soon")
            }
          >
            Google Login
          </button>

        </form>
      </div>
    </section>
  );
}