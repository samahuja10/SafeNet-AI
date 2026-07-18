import AlertRiskBadge from "./AlertRiskBadge";

export default function AlertGlassCard({
  alert,
  showPinActions,
  onPin,
  showVerifyActions,
  onVerify,
  onDelete,
  actionMode = "citizen",
}) {
  if (!alert) return null;

  const formattedDate = (() => {
    const d = alert.createdAt ? new Date(alert.createdAt) : null;
    if (!d || Number.isNaN(d.getTime())) return alert.date || "";
    return d.toLocaleDateString();
  })();

  return (
    <div className="glass cyber-card-hover overflow-hidden">
      <div className="relative">
        {alert.image ? (
          <img
            src={alert.image}
            alt={alert.title || "Alert"}
            className="h-48 w-full object-cover"
          />
        ) : (
          <div className="h-48 w-full bg-white/5" />
        )}

        <div className="absolute left-4 top-4">
          <AlertRiskBadge riskLevel={alert.riskLevel} />
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold">{alert.title}</h3>
            <p className="mt-2 text-sm text-slate-300">{alert.description}</p>
          </div>

          {(showVerifyActions || showPinActions) && (
            <div className="flex flex-col items-end gap-2">
              {showPinActions && (
                <button
                  className="btn-secondary"
                  onClick={() => onPin?.(alert._id || alert.id)}
                >
                  {alert.pinned ? "Unpin" : "Pin"}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 grid gap-2 text-sm text-slate-400">
          <div>
            <span className="text-slate-500">Location: </span>
            <span className="text-slate-300">{alert.location || "N/A"}</span>
          </div>
          <div>
            <span className="text-slate-500">Scam Type: </span>
            <span className="text-slate-300">{alert.scamType || "N/A"}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-400">{formattedDate}</div>

          {showVerifyActions && (
            <div className="flex items-center gap-2">
              {alert.isVerified ? (
                <span className="rounded-full bg-green-500/20 px-3 py-1 text-xs font-semibold text-green-300 border border-green-500/30">
                  Verified
                </span>
              ) : (
                <span className="rounded-full bg-orange-500/20 px-3 py-1 text-xs font-semibold text-orange-300 border border-orange-500/30">
                  Pending
                </span>
              )}

              <button
                className="btn-primary"
                onClick={() => onVerify?.(alert._id || alert.id)}
                disabled={alert.isVerified}
              >
                Verify
              </button>

              <button
                className="btn-secondary"
                onClick={() => onDelete?.(alert._id || alert.id)}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

