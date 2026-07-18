import { AnimatePresence, motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

export default function Toast() {
  const { toast } = useApp()

  return (
    <AnimatePresence>
      {toast.show && (
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 20 }}
          exit={{ opacity: 0, y: -30 }}
          className={`fixed right-4 top-4 z-50 rounded-xl px-4 py-3 text-white shadow-lg ${
            toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'
          }`}
        >
          {toast.message}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
