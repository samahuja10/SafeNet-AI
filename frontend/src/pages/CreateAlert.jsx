import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { createAlert } from "../services/alertService";

export default function CreateAlert() {
  const navigate = useNavigate();
  const { showToast } = useApp();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [scamType, setScamType] = useState("Other");
  const [riskLevel, setRiskLevel] = useState("Medium");
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      showToast("Title and Description are required", "error");
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("description", description);
      fd.append("location", location);
      fd.append("scamType", scamType);
      fd.append("riskLevel", riskLevel);

      if (imageFile) {
        fd.append("image", imageFile);
      }

      await createAlert(fd);
      showToast("Alert created successfully");
      navigate("/alerts");
    } catch (err) {
      showToast(err?.message || "Failed to create alert", "error");
    } finally {
      // do not touch auth state; only stop loading UI
      setLoading(false);
    }
  };


  return (
    <section className="section py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold">Create Alert</h1>
        <p className="mt-2 text-slate-300">
          Share suspicious activity. Images are uploaded securely to Cloudinary.
        </p>

        <form onSubmit={onSubmit} className="mt-8 glass p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm text-slate-300">Title</label>
              <input
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Phishing WhatsApp scam"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm text-slate-300">Description</label>
              <textarea
                className="input min-h-28"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what happened, how you were contacted, any numbers/links involved."
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">Location</label>
              <input
                className="input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City / Area"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">Scam Type</label>
              <select
                className="input"
                value={scamType}
                onChange={(e) => setScamType(e.target.value)}
              >
                {[
                  "UPI Fraud",
                  "Bank Fraud",
                  "Fake Job",
                  "OTP Scam",
                  "Investment Scam",
                  "Fake Website",
                  "Other",
                ].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">Risk Level</label>
              <select
                className="input"
                value={riskLevel}
                onChange={(e) => setRiskLevel(e.target.value)}
              >
                {["High", "Medium", "Low"].map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm text-slate-300">Image Upload</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="w-full"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
              <p className="mt-2 text-xs text-slate-400">
                Optional. Max 10MB. Supports JPG/PNG/WebP.
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate("/alerts")}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Submitting..." : "Submit Alert"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

