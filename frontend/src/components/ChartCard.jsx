export default function ChartCard({ title, children }) {
  return (
    <div className="glass h-full rounded-[20px] border border-white/10 p-4">
      <h3 className="mb-3 text-base font-semibold">{title}</h3>
      <div className="h-64">{children}</div>
    </div>
  )
}
