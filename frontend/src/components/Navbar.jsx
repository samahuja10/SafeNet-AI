import { Link, NavLink, useNavigate } from "react-router-dom";
import { FaShieldAlt, FaBars } from "react-icons/fa";
import { useState } from "react";
import { useApp } from "../context/AppContext";

export default function Navbar() {
  const navigate = useNavigate();
  const { user } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { name: "Home", path: "/" },
    { name: "Features", path: "/features" },
    { name: "Alerts", path: "/alerts" },
    { name: "Articles", path: "/articles" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-lg">
      <div className="section flex h-20 items-center justify-between">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            const token = localStorage.getItem("token");
            const isAuthed = Boolean(token && user);
            navigate(isAuthed ? "/dashboard" : "/");
          }}
          className="flex items-center gap-3"
        >
          <div className="rounded-xl bg-blue-600 p-3">
            <FaShieldAlt />
          </div>

          <div>
            <h2 className="font-bold text-xl">SafeNet AI</h2>
            <p className="text-xs text-slate-400">
              Digital Public Safety
            </p>
          </div>
        </a>



        <nav className="hidden md:flex gap-8">
          {links.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive
                  ? "text-blue-400"
                  : "hover:text-blue-400 transition"
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex gap-3">
          <Link className="btn-secondary" to="/login">
            Login
          </Link>

          <Link className="btn-primary" to="/register">
            Get Started
          </Link>
        </div>

        <button
          className="md:hidden text-2xl"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <FaBars />
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-white/10 bg-slate-900 px-6 py-4 space-y-4">
          {links.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMenuOpen(false)}
              className="block"
            >
              {item.name}
            </NavLink>
          ))}

          <Link
            to="/login"
            className="btn-secondary block text-center"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="btn-primary block text-center"
          >
            Register
          </Link>
        </div>
      )}
    </header>
  );
}