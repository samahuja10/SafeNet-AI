import { motion } from 'framer-motion'

export default function StatCard({ title, value, icon, subtitle }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="glass rounded-2xl p-5"
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="text-slate-400">{title}</p>
        <div className="text-2xl text-blue-400">{icon}</div>
      </div>
      <h3 className="text-3xl font-bold">{value}</h3>
      <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
    </motion.div>
  )
}
