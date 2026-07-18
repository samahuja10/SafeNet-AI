import { useMemo, useState } from "react";

import UploadBox from "../components/UploadBox";
import Loader from "../components/Loader";
import { useApp } from "../context/AppContext";

import { analyzeScamScreenshotImage } from "../services/scamScreenshotAnalyzerService";

const riskColorClass = (riskLevel) => {
  const v = (riskLevel || "").toUpperCase();
  if (v === "HIGH") return "bg-red-600/15 text-red-200 border-red-500/30";
  if (v === "MEDIUM") return "bg-amber-500/15 text-amber-200 border-amber-500/30";
  return "bg-emerald-500/15 text-emerald-200 border-emerald-500/30";
};

export default function ScamScreenshotAnalyzer() {
  const { showToast } = useApp();

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const riskLabel = useMemo(() => {
    return result?.riskLevel ? String(result.riskLevel).toUpperCase() : "";
  }, [result?.riskLevel]);

  const onFileChange = (nextFile) => {
    setResult(null);
    setFile(nextFile);

    if (previewUrl) {
      try {
        URL.revokeObjectURL(previewUrl);
      } catch {
        // ignore
      }
    }

    if (!nextFile) {
      setPreviewUrl("");
      return;
    }

    setPreviewUrl(URL.createObjectURL(nextFile));
  };

  const handleAnalyze = async () => {
    if (!file) {
      showToast("Upload a screenshot image first", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await analyzeScamScreenshotImage(file);
      setResult(res);
      showToast("Screenshot analysis completed");
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || "Analysis failed";
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeAnother = () => {
    setResult(null);

    if (previewUrl) {
      try {
        URL.revokeObjectURL(previewUrl);
      } catch {
        // ignore
      }
    }

    setFile(null);
    setPreviewUrl("");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">AI Screenshot Analyzer</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass rounded-2xl p-6 space-y-4">
          <UploadBox label="Upload Screenshot" accept="image/*" onFileChange={onFileChange} />

          {previewUrl && (
            <div className="overflow-hidden rounded-xl border border-white/15 bg-black/10">
              <img
                src={previewUrl}
                alt="Uploaded screenshot preview"
                className="h-56 w-full object-contain"
              />
            </div>
          )}

          <button className="btn-primary w-full" onClick={handleAnalyze} disabled={loading}>
            {loading ? "Analyzing..." : "Analyze Screenshot"}
          </button>

          {loading && <Loader />}

          {result && (
            <button
              type="button"
              className="btn-secondary w-full"
              onClick={handleAnalyzeAnother}
              disabled={loading}
            >
              Analyze Another Screenshot
            </button>
          )}
        </div>

        <div className="glass rounded-2xl p-6">
          {!result ? (
            <p className="text-slate-400">No analysis yet. Upload a screenshot and click Analyze.</p>
          ) : (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Results Card</h2>

              <div className={`rounded-xl border p-4 ${riskColorClass(riskLabel)}`}>
                <div className="text-xs text-slate-300">Risk Level</div>
                <div className="text-2xl font-bold">{riskLabel}</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                  <div className="text-xs text-slate-300">Scam Probability</div>
                  <div className="text-2xl font-bold">{result?.scamProbability ?? ""}%</div>
                </div>

                <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                  <div className="text-xs text-slate-300">Confidence</div>
                  <div className="text-2xl font-bold">{result?.confidence ?? ""}%</div>
                </div>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <div className="text-xs text-slate-300">Category</div>
                <div className="text-lg font-semibold">{result?.category ?? ""}</div>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <div className="text-xs text-slate-300">Summary</div>
                <div className="text-sm text-slate-100">{result?.summary ?? ""}</div>
              </div>

              <div>
                <div className="mb-2 text-sm font-semibold">Red Flags</div>
                <ul className="space-y-2">
                  {(result?.redFlags || []).map((item, idx) => (
                    <li key={`${idx}-${item}`} className="text-sm text-slate-100">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="mb-2 text-sm font-semibold">Recommendations</div>
                <ul className="space-y-2">
                  {(result?.recommendations || []).map((item, idx) => (
                    <li key={`${idx}-${item}`} className="text-sm text-slate-100">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

