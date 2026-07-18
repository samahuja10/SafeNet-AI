export default function AlertRiskBadge({ riskLevel }) {
  const normalized = (riskLevel || "").toLowerCase();

  const styleMap = {
    high: "bg-red-500/20 text-red-300 border-red-500/30",
    medium: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    low: "bg-green-500/20 text-green-300 border-green-500/30",
  };

  const className = styleMap[normalized] || "bg-blue-500/20 text-blue-300 border-blue-500/30";

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border px-3 py-1 text-xs font-semibold ${className}`}
    >
      {riskLevel || "N/A"}
    </span>
  );
}

