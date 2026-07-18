import { useMemo, useState } from 'react'
import {
  FaBell,
  FaCheckCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaLock,
  FaShieldAlt,
  FaUserCheck,
  FaTrash,
} from 'react-icons/fa'

import { useApp } from '../context/AppContext'

const TYPE_META = {
  'Fraud Report Submitted': { icon: <FaExclamationTriangle className="text-yellow-400" /> },
  'Report Status Updated': { icon: <FaInfoCircle className="text-blue-400" /> },
  'Alert Verified': { icon: <FaShieldAlt className="text-emerald-400" /> },
  'New Security Alert': { icon: <FaLock className="text-red-400" /> },
  'Login Success': { icon: <FaUserCheck className="text-green-400" /> },
  'Password Changed': { icon: <FaCheckCircle className="text-emerald-400" /> },
  'AI Analysis Completed': { icon: <FaInfoCircle className="text-purple-400" /> },
}

function formatTime(ts) {
  if (!ts) return ''
  const date = new Date(ts)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    month: 'short',
    day: '2-digit',
  })
}

export default function Notifications() {
  const { notifications, setNotifications } = useApp()

  const [filter, setFilter] = useState('all') // all | unread | read
  const [query, setQuery] = useState('')

  const markAsRead = (id) => {
    setNotifications((prev) => (prev || []).map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const markAllRead = () => {
    setNotifications((prev) => (prev || []).map((n) => ({ ...n, read: true })))
  }

  const deleteNotification = (id) => {
    setNotifications((prev) => (prev || []).filter((n) => n.id !== id))
  }

  const clearAll = () => setNotifications([])

  const filtered = useMemo(() => {
    let list = [...(notifications || [])]
    list.sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0))

    if (filter === 'unread') list = list.filter((n) => !n.read)
    if (filter === 'read') list = list.filter((n) => n.read)

    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter((n) => {
        const title = (n.title || '').toLowerCase()
        const desc = (n.description || n.text || '').toLowerCase()
        return title.includes(q) || desc.includes(q)
      })
    }

    return list
  }, [notifications, filter, query])

  return (
    <section className="section py-10">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-4xl font-bold gradient-text">Notifications</h1>
          <p className="mt-2 text-sm text-slate-400">Manage and review your latest updates.</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            className="input w-full sm:w-44"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
          </select>

          <input
            className="input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notifications"
          />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
            {filtered.length} results
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary px-4 py-2 text-sm" onClick={markAllRead}>
            Mark all read
          </button>
          <button className="btn-secondary px-4 py-2 text-sm text-red-300 hover:bg-red-500/10" onClick={clearAll}>
            Clear all
          </button>
        </div>
      </div>

      <div className="mt-8 space-y-5">
        {filtered.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="text-sm font-semibold text-slate-200">No notifications found</p>
            <p className="mt-1 text-xs text-slate-400">Try a different filter or search query.</p>
          </div>
        ) : (
          filtered.map((item) => {
            const meta = TYPE_META[item.type] || { icon: <FaBell className="text-blue-400" /> }
            return (
              <div
                key={item.id}
                className={`glass rounded-2xl p-6 border transition-all ${
                  item.read ? 'border-green-500/20 opacity-80' : 'border-blue-400/40 shadow-[0_0_0_1px_rgba(147,197,253,0.12)]'
                }`}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex gap-4">
                    <div className="text-2xl mt-0.5">{meta.icon}</div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-semibold">{item.title}</h2>
                        {!item.read && (
                          <span className="rounded-full border border-blue-300/20 bg-blue-400/10 px-2 py-0.5 text-[10px] font-bold text-blue-200">
                            NEW
                          </span>
                        )}
                      </div>

                      <p className="text-slate-300 mt-2">{item.description || item.text || ''}</p>
                      <p className="text-sm text-slate-500 mt-3">{formatTime(item.timestamp)}</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
                    {!item.read ? (
                      <button
                        onClick={() => markAsRead(item.id)}
                        className="btn-primary flex items-center gap-2"
                      >
                        <FaCheckCircle />
                        Mark Read
                      </button>
                    ) : (
                      <button className="btn-secondary px-4 py-2 text-sm opacity-70" disabled>
                        Read
                      </button>
                    )}

                    <button
                      onClick={() => deleteNotification(item.id)}
                      className="btn-secondary px-4 py-2 text-sm text-red-300 hover:bg-red-500/10 flex items-center gap-2"
                    >
                      <FaTrash />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </section>
  )
}

