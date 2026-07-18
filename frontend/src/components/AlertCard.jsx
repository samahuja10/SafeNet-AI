export default function AlertCard({ alert, onPin }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-2 flex items-center justify-between">
        <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs text-blue-300">
          {alert.category}
        </span>
        <button className="btn-secondary" onClick={() => onPin(alert.id)}>
          {alert.pinned ? 'Unpin' : 'Pin'}
        </button>
      </div>
      <h3 className="text-lg font-semibold">{alert.title}</h3>
      <p className="mt-2 text-slate-300">{alert.description}</p>
      <p className="mt-3 text-sm text-slate-400">{alert.date}</p>
    </div>
  )
}
