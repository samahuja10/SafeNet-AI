import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { validateRegister } from "../utils/validators";
import { useApp } from "../context/AppContext";

export default function Register() {
  const navigate = useNavigate();
  const { showToast } = useApp();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validateRegister(form);
    setErrors(validation);

    if (Object.keys(validation).length) return;

    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/auth/register",
        {
          name: form.fullName,
          email: form.email,
          password: form.password,
        }
      );

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      showToast("Account Created Successfully");

      navigate("/dashboard");

    } catch (error) {
      showToast(
        error.response?.data?.message || "Registration Failed",
        "error"
      );
    }
  };

  return (
    <section className="section py-16">
      <div className="glass mx-auto max-w-2xl rounded-3xl p-8">
        <h1 className="text-3xl font-bold">Create Account</h1>

        <form
          onSubmit={handleSubmit}
          className="mt-6 grid gap-4 md:grid-cols-2"
        >
          <div>
            <input
              name="fullName"
              placeholder="Full Name"
              className="input"
              value={form.fullName}
              onChange={handleChange}
            />
            {errors.fullName && (
              <p className="mt-1 text-sm text-red-400">
                {errors.fullName}
              </p>
            )}
          </div>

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
              name="phone"
              placeholder="Phone"
              className="input"
              value={form.phone}
              onChange={handleChange}
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-red-400">
                {errors.phone}
              </p>
            )}
          </div>

          <div>
            <select
              name="role"
              className="input"
              value={form.role}
              onChange={handleChange}
            >
              <option value="">Select Role</option>
              <option value="Citizen">Citizen</option>
              <option value="Admin">Admin</option>
            </select>

            {errors.role && (
              <p className="mt-1 text-sm text-red-400">
                {errors.role}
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

          <div>
            <input
              name="confirmPassword"
              type="password"
              placeholder="Confirm Password"
              className="input"
              value={form.confirmPassword}
              onChange={handleChange}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-400">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="btn-primary w-full"
            >
              Create Account
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}