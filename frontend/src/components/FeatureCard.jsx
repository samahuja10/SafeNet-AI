export default function FeatureCard({ icon, title, description }) {
  return (
    <div className="glass rounded-2xl p-6 transition hover:-translate-y-1">
      <div className="mb-4 text-3xl text-cyan-400">{icon}</div>
      <h3 className="mb-2 text-xl font-semibold">{title}</h3>
      <p className="text-slate-300">{description}</p>
    </div>
  )
}
