export default function ReportCard({ report }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-semibold">{report.title}</h3>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs">{report.status}</span>
      </div>
      <p className="text-sm text-slate-300">{report.description}</p>
      <div className="mt-3 flex items-center justify-between text-sm text-slate-400">
        <span>{report.type}</span>
        <span>{report.location}</span>
      </div>
    </div>
  )
}
