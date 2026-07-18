import { useEffect, useMemo, useRef, useState } from 'react'
import {
  FaBell,
  FaCheckCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaLock,
  FaShieldAlt,
  FaUserCheck,
  FaTrash,
  FaTrashAlt,
  FaRegCheckCircle,
} from 'react-icons/fa'

import { useApp } from '../context/AppContext'

const TYPE_META = {
  'Fraud Report Submitted': { icon: <FaExclamationTriangle className="text-yellow-400" />, badge: 'border-amber-500/20 bg-amber-400/10' },
  'Report Status Updated': { icon: <FaInfoCircle className="text-blue-400" />, badge: 'border-blue-500/20 bg-blue-500/10' },
  'Alert Verified': { icon: <FaShieldAlt className="text-emerald-400" />, badge: 'border-emerald-500/20 bg-emerald-500/10' },
  'New Security Alert': { icon: <FaLock className="text-red-400" />, badge: 'border-red-500/20 bg-red-500/10' },
  'Login Success': { icon: <FaUserCheck className="text-green-400" />, badge: 'border-green-500/20 bg-green-500/10' },
  'Password Changed': { icon: <FaCheckCircle className="text-emerald-400" />, badge: 'border-emerald-500/20 bg-emerald-500/10' },
  'AI Analysis Completed': { icon: <FaInfoCircle className="text-purple-400" />, badge: 'border-purple-500/20 bg-purple-500/10' },
}

function formatTime(ts) {
  if (!ts) return ''
  const date = typeof ts === 'string' || typeof ts === 'number' ? new Date(ts) : ts
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    month: 'short',
    day: '2-digit',
  })
}

export default function NotificationDropdown() {
  const { notifications, setNotifications } = useApp()

  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return

    const onDown = (e) => {
      if (!rootRef.current) return
      if (!rootRef.current.contains(e.target)) setOpen(false)
    }

    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const unreadCount = useMemo(() => {
    return (notifications || []).filter((n) => !n.read).length
  }, [notifications])

  const toggle = () => setOpen((v) => !v)

  const markAsRead = (id) => {
    setNotifications((prev) => (prev || []).map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const markAllRead = () => {
    setNotifications((prev) => (prev || []).map((n) => ({ ...n, read: true })))
  }

  const deleteNotification = (id) => {
    setNotifications((prev) => (prev || []).filter((n) => n.id !== id))
  }

  const clearAll = () => {
    setNotifications([])
  }

  const list = useMemo(() => {
    const arr = [...(notifications || [])]
    arr.sort((a, b) => new Date(b.timestamp || b.createdAt || 0) - new Date(a.timestamp || a.createdAt || 0))
    return arr
  }, [notifications])

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-label="Notifications"
        className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10"
        onClick={toggle}
      >
        <FaBell className="text-lg" />
        {unreadCount > 0 && (
          <span className="absolute right-2 top-2 inline-flex h-2 w-2 items-center justify-center">
            <span className="h-2 w-2 rounded-full bg-blue-300 shadow-[0_0_10px_rgba(147,197,253,0.8)]" />
          </span>
        )}
        {unreadCount > 9 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-400 px-1 text-[10px] font-bold text-slate-950">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
  <div
    className="absolute right-0 z-[9999] mt-3 w-[360px] max-w-[90vw] origin-top-right rounded-2xl border border-white/10 bg-slate-950/95 backdrop-blur-xl shadow-2xl shadow-black/30"
  >
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-100">Notifications</p>
              <p className="text-xs text-slate-400">{unreadCount} unread</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="btn-secondary px-3 py-2 text-xs" onClick={markAllRead}>
                Mark all read
              </button>
            </div>
          </div>

          <div className="max-h-[420px] overflow-auto px-2 py-2">
            {list.length === 0 ? (
              <div className="px-3 py-6 text-center">
                <p className="text-sm font-medium text-slate-200">No notifications</p>
                <p className="mt-1 text-xs text-slate-400">You’re all caught up.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {list.map((n) => {
                  const meta = TYPE_META[n.type] || { icon: <FaBell className="text-blue-400" />, badge: 'border-blue-500/20 bg-blue-500/10' }
                  return (
                    <div
                      key={n.id}
                      className={`group rounded-xl px-3 py-3 border transition-all ${
                        meta.badge
                      } ${n.read ? 'opacity-80' : 'opacity-100'} ${
                        !n.read ? 'border-blue-400/40 shadow-[0_0_0_1px_rgba(147,197,253,0.15)]' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5">{meta.icon}</div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-slate-100 truncate">{n.title}</p>
                              {!n.read && (
                                <span className="rounded-full border border-blue-300/20 bg-blue-400/10 px-2 py-0.5 text-[10px] font-bold text-blue-200">
                                  NEW
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-slate-300 leading-4">{n.description || n.text || ''}</p>
                            <p className="mt-2 text-[11px] text-slate-500">{formatTime(n.timestamp)}</p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          {!n.read ? (
                            <button className="btn-primary px-3 py-1 text-xs" onClick={() => markAsRead(n.id)}>
                              Mark read
                            </button>
                          ) : (
                            <button
                              className="btn-secondary px-3 py-1 text-xs opacity-80 group-hover:opacity-100"
                              onClick={() => markAsRead(n.id)}
                              disabled
                              title="Already read"
                            >
                              Read
                            </button>
                          )}
                          <button
                            className="btn-secondary px-3 py-1 text-xs text-red-300 hover:bg-red-500/10"
                            onClick={() => deleteNotification(n.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-white/10">
            <button className="btn-secondary px-3 py-2 text-xs" onClick={clearAll}>
              Clear all
            </button>
            <button className="btn-primary px-3 py-2 text-xs" onClick={() => (window.location.href = '/notifications')}>
              View all
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

