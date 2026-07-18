import { useEffect, useState } from "react";
import axios from "axios";

export default function MyReports() {
  const [reports, setReports] = useState([]);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/reports/my-reports",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setReports(res.data.reports);
    } catch (err) {
      console.log(err);
    }
  };

  const handleDownloadPdf = async (reportId) => {
    try {
      setDownloadingId(reportId);

      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/reports/${reportId}/pdf`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        }
      );

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `SafeNet_Report_${reportId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.log(err);
      alert(err?.response?.data?.message || "Failed to download PDF");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="section py-10">
      <h1 className="text-4xl font-bold mb-8">
        My Reports
      </h1>

      {reports.length === 0 ? (
        <h2>No Reports Found</h2>
      ) : (
        reports.map((report) => (
          <div
            key={report._id}
            className="glass rounded-xl p-5 mb-5"
          >
            <div className="mb-3 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">
                  {report.title}
                </h2>
              </div>

              <button
                className="btn-primary"
                onClick={() => handleDownloadPdf(report._id)}
                disabled={downloadingId === report._id}
              >
                {downloadingId === report._id
                  ? "Generating PDF..."
                  : "Download PDF"}
              </button>
            </div>

            <p>{report.description}</p>

            <p>📍 {report.location}</p>

            <p>💰 ₹{report.amountLost}</p>

            <p>Status : {report.status}</p>
          </div>
        ))
      )}
    </div>
  );
}

