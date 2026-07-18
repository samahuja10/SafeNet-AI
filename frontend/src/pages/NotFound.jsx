import { Link } from "react-router-dom";
import { FaHome } from "react-icons/fa";

export default function NotFound() {
  return (
    <section className="section flex min-h-[80vh] flex-col items-center justify-center text-center">
      <h1 className="gradient-text text-8xl font-bold">
        404
      </h1>

      <h2 className="mt-6 text-3xl font-semibold">
        Page Not Found
      </h2>

      <p className="mt-4 max-w-lg text-slate-400">
        The page you are looking for doesn't exist or has been moved.
      </p>

      <Link
        to="/"
        className="btn-primary mt-10 flex items-center gap-3"
      >
        <FaHome />
        Back to Home
      </Link>
    </section>
  );
}