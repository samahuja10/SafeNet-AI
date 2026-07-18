export default function RiskMeter({ value = 0 }) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span>Risk Score</span>
        <span>{value}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full ${
            value >= 80 ? 'bg-red-500' : value >= 50 ? 'bg-yellow-400' : 'bg-green-500'
          }`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}
