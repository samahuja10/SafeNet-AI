import { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

export default function ReportDetails() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const token = localStorage.getItem("token");

  const fetchReport = async () => {
    try {
      // No existing report details endpoint in this repo.
      // Keeping this page additive but it will not be wired into routes unless you add an endpoint.
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);
      const res = await axios.get(`http://localhost:5000/api/reports/${id}/pdf`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `SafeNet_Report_${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.log(err);
      alert(err?.response?.data?.message || "Failed to download PDF");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <div className="section py-10">Loading...</div>;

  return (
    <div className="section py-10">
      <h1 className="text-3xl font-bold mb-6">Report Details</h1>
      <button
        onClick={handleDownloadPdf}
        className="btn-primary"
        disabled={downloading}
      >
        {downloading ? "Generating PDF..." : "Download PDF"}
      </button>

      {!report ? (
        <p className="mt-4 text-slate-300">
          Report details UI is not wired because no backend details endpoint exists in this project.
        </p>
      ) : null}
    </div>
  );
}

