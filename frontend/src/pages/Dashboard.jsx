import { Link } from "react-router-dom";
import axios from "axios";

import {
  FaPlusCircle,
  FaHistory,
  FaPhoneAlt,
  FaRobot,
  FaArrowRight,
  FaShieldAlt,
  FaUserCheck,
  FaChartLine,
  FaSearch,
  FaGlobe,
  FaMoon,
} from "react-icons/fa";
import { useEffect, useState } from 'react'
import { FaBell, FaCheckCircle, FaFileAlt, FaUsers } from 'react-icons/fa'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area
} from 'recharts'
import ChartCard from '../components/ChartCard'
import NotificationDropdown from '../components/NotificationDropdown'
import { useApp } from '../context/AppContext'


const NEWS_API_URL = 'http://localhost:5000/api/news'
const EMERGENCY_API_URL = 'http://localhost:5000/api/emergency'
const MY_REPORTS_API_URL = 'http://localhost:5000/api/reports/my-reports'
const NEWS_PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="%230f172a"/><rect x="64" y="48" width="512" height="264" rx="18" fill="%231e293b"/><path d="M320 92l96 40v58c0 60-40 94-96 116-56-22-96-56-96-116v-58l96-40z" fill="%2306b6d4"/><path d="M282 174l28 28 58-70" fill="none" stroke="%23e0f2fe" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><text x="320" y="282" text-anchor="middle" fill="%23cbd5e1" font-family="Arial" font-size="24" font-weight="700">Cyber Security News</text></svg>'

const getArticleTime = (article) => {
  const timestamp = new Date(article.publishedAt).getTime()
  return Number.isNaN(timestamp) ? 0 : timestamp
}

const truncateText = (value = '', maxLength = 120) => {
  if (value.length <= maxLength) return value
  return `${value.slice(0, maxLength).trim()}...`
}

const formatDate = (date) => {
  if (!date) return 'Recently published'

  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return date

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const normalizeStatus = (status = '') => status.toString().trim().toLowerCase()

const getReportDate = (report) => report.createdAt || report.updatedAt || report.date

function AnimatedCounter({ value }) {
  const numericValue = Number(value) || 0
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    let frameId
    const duration = 700
    const startedAt = performance.now()

    const animate = (timestamp) => {
      const progress = Math.min((timestamp - startedAt) / duration, 1)
      setDisplayValue(Math.round(numericValue * progress))

      if (progress < 1) {
        frameId = requestAnimationFrame(animate)
      }
    }

    frameId = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(frameId)
  }, [numericValue])

  return displayValue.toLocaleString()
}

export default function Dashboard() {
  const { user } = useApp()
  const [liveReports, setLiveReports] = useState([])
  const [reportsLoading, setReportsLoading] = useState(true)
  const [reportsError, setReportsError] = useState(false)
  const [newsArticles, setNewsArticles] = useState([])
  const [newsLoading, setNewsLoading] = useState(true)
  const [newsError, setNewsError] = useState(false)
  const [darkModeEnabled, setDarkModeEnabled] = useState(true)
  const [emergencyContacts, setEmergencyContacts] = useState({
    national: null,
    nearestCell: null,
    loading: true,
  })
  const [stats, setStats] = useState({
    totalReports: 0,
    pendingReports: 0,
    resolvedReports: 0,
  })

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const token = localStorage.getItem("token");

        const { data } = await axios.get(
          "http://localhost:5000/api/dashboard/stats",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setStats(data.stats || {
          totalReports: 0,
          pendingReports: 0,
          resolvedReports: 0,
        });
      } catch (error) {
        setStats({
          totalReports: 0,
          pendingReports: 0,
          resolvedReports: 0,
        });
      }
    };

    fetchDashboardStats();
  }, [])

  useEffect(() => {
    const fetchMyReports = async () => {
      try {
        const token = localStorage.getItem("token");

        const { data } = await axios.get(MY_REPORTS_API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const reports = Array.isArray(data?.reports) ? data.reports : []
        setLiveReports(reports)
        setReportsError(!data?.success)
      } catch (error) {
        setLiveReports([])
        setReportsError(true)
      } finally {
        setReportsLoading(false)
      }
    }

    fetchMyReports()
  }, [])

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const { data } = await axios.get(NEWS_API_URL)
        const articles = Array.isArray(data?.articles)
          ? data.articles
              .filter((article) => article?.title && article?.url)
              .sort((first, second) => getArticleTime(second) - getArticleTime(first))
              .slice(0, 5)
          : []

        setNewsArticles(articles)
        setNewsError(!data?.success || articles.length === 0)
      } catch (error) {
        setNewsArticles([])
        setNewsError(true)
      } finally {
        setNewsLoading(false)
      }
    }

    fetchNews()
  }, [])

  useEffect(() => {
    const fetchEmergencyContacts = async () => {
      try {
        const { data } = await axios.get(EMERGENCY_API_URL)

        setEmergencyContacts({
          national: data?.national || null,
          nearestCell: Array.isArray(data?.local) ? data.local[0] || null : null,
          loading: false,
        })
      } catch (error) {
        setEmergencyContacts({
          national: null,
          nearestCell: null,
          loading: false,
        })
      }
    }

    fetchEmergencyContacts()
  }, [])

  const liveStatusCounts = liveReports.reduce(
    (counts, report) => {
      const status = normalizeStatus(report.status)

      if (status === 'resolved') counts.resolved += 1
      else if (status === 'under review') counts.review += 1
      else if (status === 'rejected') counts.rejected += 1
      else counts.pending += 1

      return counts
    },
    {
      resolved: 0,
      pending: 0,
      review: 0,
      rejected: 0,
    }
  )

  const hasLiveReports = liveReports.length > 0
  const reportStatusCounts = hasLiveReports
    ? liveStatusCounts
    : {
        resolved: stats.resolvedReports || 0,
        pending: stats.pendingReports || 0,
        review: 0,
        rejected: 0,
      }

  const pieData = [
    { name: 'Resolved', value: reportStatusCounts.resolved },
    { name: 'Pending', value: reportStatusCounts.pending },
    { name: 'Review', value: reportStatusCounts.review },
    { name: 'Rejected', value: reportStatusCounts.rejected },
  ].filter((item) => item.value > 0)

  const statusChartData = [
    { name: 'Pending', reports: reportStatusCounts.pending },
    { name: 'Review', reports: reportStatusCounts.review },
    { name: 'Resolved', reports: reportStatusCounts.resolved },
    { name: 'Rejected', reports: reportStatusCounts.rejected },
  ]

  const trendChartData = liveReports.reduce((months, report) => {
    const reportDate = new Date(getReportDate(report))
    const label = Number.isNaN(reportDate.getTime())
      ? 'Unknown'
      : reportDate.toLocaleDateString('en-IN', { month: 'short' })

    const existingMonth = months.find((item) => item.name === label)
    if (existingMonth) {
      existingMonth.reports += 1
    } else {
      months.push({ name: label, reports: 1 })
    }

    return months
  }, [])

  const chartTrendData = trendChartData.length > 0
    ? trendChartData.slice(-6)
    : [{ name: 'Current', reports: stats.totalReports }]

  const currentDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const userName = user?.name || 'SafeNet User'
  const userInitials = userName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const actionCards = [
    {
      title: 'Submit Fraud Report',
      description: 'Report UPI fraud, phishing, fake calls and cyber crimes.',
      to: '/fraud-report',
      icon: <FaPlusCircle />,
      gradient: 'from-red-500/25 via-red-500/10 to-rose-500/5',
      iconStyle: 'bg-red-500/20 text-red-300 shadow-red-500/30',
      borderStyle: 'border-red-400/20 hover:border-red-300/40 hover:shadow-red-950/30',
    },
    {
      title: 'My Reports',
      description: 'Track all submitted reports.',
      to: '/my-reports',
      icon: <FaHistory />,
      gradient: 'from-blue-500/25 via-blue-500/10 to-cyan-500/5',
      iconStyle: 'bg-blue-500/20 text-blue-300 shadow-blue-500/30',
      borderStyle: 'border-blue-400/20 hover:border-blue-300/40 hover:shadow-blue-950/30',
    },
    {
      title: 'Emergency 1930',
      description: 'National Cyber Fraud Helpline',
      href: `tel:${emergencyContacts.national?.helpline || '1930'}`,
      icon: <FaPhoneAlt />,
      gradient: 'from-green-500/25 via-emerald-500/10 to-lime-500/5',
      iconStyle: 'bg-green-500/20 text-green-300 shadow-green-500/30',
      borderStyle: 'border-green-400/20 hover:border-green-300/40 hover:shadow-green-950/30',
    },
    {
      title: 'AI Scam Analyzer',
      description: 'Analyze suspicious messages instantly',
      to: '/scam-analyzer',
      icon: <FaRobot />,
      gradient: 'from-purple-500/25 via-violet-500/10 to-fuchsia-500/5',
      iconStyle: 'bg-purple-500/20 text-purple-300 shadow-purple-500/30',
      borderStyle: 'border-purple-400/20 hover:border-purple-300/40 hover:shadow-purple-950/30',
    },
  ]

  const statCards = [
    {
      title: 'Users',
      value: 1,
      subtitle: 'Active platform users',
      trend: '+12% secure reach',
      icon: <FaUsers />,
      color: 'text-blue-300 bg-blue-500/15',
    },
    {
      title: 'Reports',
      value: stats.totalReports,
      subtitle: 'Total reports submitted',
      trend: '+8% this month',
      icon: <FaFileAlt />,
      color: 'text-cyan-300 bg-cyan-500/15',
    },
    {
      title: 'Alerts',
      value: stats.pendingReports,
      subtitle: 'Public safety notifications',
      trend: 'Live monitoring',
      icon: <FaBell />,
      color: 'text-amber-300 bg-amber-500/15',
    },
    {
      title: 'Resolved',
      value: stats.resolvedReports,
      subtitle: 'Successfully handled cases',
      trend: '+15% closure rate',
      icon: <FaCheckCircle />,
      color: 'text-emerald-300 bg-emerald-500/15',
    },
  ]

  const recentReports = liveReports.slice(0, 5)

  return (
    <div className="space-y-5">
<div className="glass relative z-50 overflow-visible flex flex-col gap-3 rounded-[20px] border border-white/10 p-3 shadow-lg shadow-black/10 lg:flex-row lg:items-center lg:justify-between">        <div className="relative flex-1">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            placeholder="Search reports, threats, alerts..."
            className="h-11 w-full rounded-2xl border border-white/10 bg-white/5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-300/40 focus:bg-white/10"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <NotificationDropdown />

          <button className="flex h-11 items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 text-sm text-slate-200 transition hover:bg-white/10">
            <FaGlobe />
            EN
          </button>
          <button
            type="button"
            onClick={() => setDarkModeEnabled((value) => !value)}
            className="flex h-11 items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 text-sm text-slate-200 transition hover:bg-white/10"
          >
            <FaMoon />
            {darkModeEnabled ? 'Dark' : 'Light'}
          </button>
          <Link to="/profile" className="cursor-pointer">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={userName}
                className="h-11 w-11 rounded-2xl object-cover ring-1 ring-blue-300/30"
              />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/20 font-bold text-blue-200 ring-1 ring-blue-300/30">
                {userInitials}
              </div>
            )}
          </Link>
        </div>
      </div>

      <section className="glass overflow-hidden rounded-[20px] border border-blue-400/10 bg-gradient-to-br from-blue-500/10 via-slate-950/30 to-cyan-500/5 p-5 shadow-xl shadow-blue-950/20">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-blue-300/20 bg-blue-400/10 px-3 py-1 text-sm text-blue-200">
                {currentDate}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1 text-sm text-emerald-200">
                <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_14px_rgba(110,231,183,0.9)]" />
                Online
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Dashboard</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Welcome back, {userName}. Monitor reports, cyber alerts, and response activity from one secure command center.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-500/20 text-xl text-blue-200">
                <FaShieldAlt />
              </div>
              <div>
                <p className="text-sm text-slate-400">Protection status</p>
                <p className="font-semibold text-emerald-300">All systems active</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-300/90">Quick Actions</p>
            <h2 className="mt-1 text-xl font-bold tracking-tight">Launch Core Workflows</h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {actionCards.map((card) => {
            const CardTag = card.href ? 'a' : Link
            const cardProps = card.href ? { href: card.href } : { to: card.to }

            return (
              <CardTag
                key={card.title}
                {...cardProps}
                className={`group glass cyber-card-hover relative min-h-[150px] overflow-hidden rounded-[22px] border bg-gradient-to-br ${card.gradient} ${card.borderStyle} p-5 shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl cyber-glow`}
              >
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-3xl transition duration-300 group-hover:scale-125" />
                <div className="relative flex h-full flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className={`flex h-14 w-14 items-center justify-center rounded-full text-2xl shadow-lg ${card.iconStyle} cyber-icon-float`}>
                      {card.icon}
                    </div>
                    <span className="cyber-arrow-nudge flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-sm text-slate-100 transition duration-300 group-hover:translate-x-1 group-hover:bg-white/20">
                      <FaArrowRight />
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">{card.title}</h3>
                    <p className="mt-1 text-sm leading-5 text-slate-300">{card.description}</p>
                  </div>
                </div>
              </CardTag>
            )
          })}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="glass cyber-card-hover relative flex min-h-32 flex-col justify-between rounded-[20px] border border-white/10 p-4 shadow-lg shadow-black/10 transition-all duration-300"
          >
            <div className="flex items-start justify-between">

              <div>
                <p className="text-sm text-slate-400">{stat.title}</p>
                <h3 className="mt-1 text-3xl font-bold tabular-nums">
                  <AnimatedCounter value={stat.value} />
                </h3>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-2xl text-lg ${stat.color}`}>
                {stat.icon}
              </div>
            </div>
            <div>
              <p className="text-sm text-slate-400">{stat.subtitle}</p>
              <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/10">
                  <FaChartLine />
                </span>
                <span className="tabular-nums">{stat.trend}</span>
              </p>
            </div>
          </div>
        ))}
      </section>

      <section className="glass rounded-[20px] border border-white/10 p-4 shadow-xl shadow-black/10">
        <div className="grid gap-4 lg:grid-cols-[260px_1fr] lg:items-center">
          <div className="flex items-center gap-4 rounded-[18px] border border-white/10 bg-white/5 p-4">
            <div className="rounded-full bg-gradient-to-br from-blue-400 via-cyan-300 to-violet-400 p-1">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={userName}
                  className="h-16 w-16 rounded-full border-4 border-slate-950 object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-slate-950 bg-slate-800 text-xl font-bold">
                  {userInitials}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-lg font-bold">{userName}</h2>
                <span className="rounded-full bg-emerald-400/15 p-1 text-emerald-300">
                  <FaUserCheck />
                </span>
              </div>
              <p className="mt-1 w-fit rounded-full border border-blue-300/20 bg-blue-400/10 px-3 py-1 text-xs text-blue-200">
                {user?.role || 'Citizen'}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[18px] border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Email</p>
              <p className="mt-1 break-words text-sm font-semibold">{user?.email || 'Not available'}</p>
            </div>
            <div className="rounded-[18px] border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Phone</p>
              <p className="mt-1 text-sm font-semibold">{user?.phone || 'Not available'}</p>
            </div>
            <div className="rounded-[18px] border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Member Since</p>
              <p className="mt-1 text-sm font-semibold">{user?.memberSince || '2026'}</p>
            </div>
            <div className="rounded-[18px] border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Location</p>
              <p className="mt-1 text-sm font-semibold">{user?.location || 'Not available'}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="min-h-[300px] w-full min-w-0">
          <ChartCard title="Case Resolution Mix">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData.length ? pieData : [{ name: 'No Reports', value: 1 }]} dataKey="value" outerRadius={86} label>
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={['#22c55e', '#f59e0b', '#3b82f6', '#ef4444'][index]} />
                  ))}
                  {!pieData.length && <Cell fill="#334155" />}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="min-h-[300px] w-full min-w-0">
          <ChartCard title="Report Status">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#cbd5e1" />
                <YAxis stroke="#cbd5e1" />
                <Tooltip />
                <Bar dataKey="reports" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="min-h-[300px] w-full min-w-0">
          <ChartCard title="Report Trend">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartTrendData}>
                <defs>
                  <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#cbd5e1" />
                <YAxis stroke="#cbd5e1" />
                <Tooltip />
                <Area type="monotone" dataKey="reports" stroke="#3b82f6" fillOpacity={1} fill="url(#colorReports)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2 xl:grid-cols-2">
        <div className="glass w-full min-w-0 rounded-[20px] border border-white/10 p-4 shadow-xl shadow-black/10">

          <div className="mb-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">Reports</p>
              <h2 className="mt-1 text-xl font-bold">Recent Reports</h2>
            </div>
          </div>
          {reportsLoading && (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="rounded-[18px] border border-white/10 bg-white/5 p-4">
                  <div className="h-5 w-2/3 animate-pulse rounded bg-slate-700/60" />
                  <div className="mt-3 h-4 w-full animate-pulse rounded bg-slate-700/60" />
                  <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-slate-700/60" />
                </div>
              ))}
            </div>
          )}

          {!reportsLoading && reportsError && (
            <div className="rounded-[18px] border border-white/10 bg-white/5 p-5 text-center text-slate-300">
              No reports available.
            </div>
          )}

          {!reportsLoading && !reportsError && recentReports.length === 0 && (
            <div className="rounded-[18px] border border-white/10 bg-white/5 p-5 text-center text-slate-300">
              No reports available.
            </div>
          )}

          {!reportsLoading && !reportsError && recentReports.length > 0 && (
          <div className="space-y-3">
            {recentReports.map((report) => (
              <div
                key={report._id || report.id}
                className="rounded-[18px] border border-white/10 bg-white/5 p-4 transition-all duration-300 hover:border-blue-300/30 hover:bg-white/10"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{report.title}</h3>
                    <p className="mt-1 text-sm leading-5 text-slate-300">{truncateText(report.description || '', 110)}</p>
                  </div>
                  <span className="rounded-full border border-blue-300/20 bg-blue-400/10 px-3 py-1 text-xs font-semibold text-blue-200">
                    {report.status}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-400">
                  <span>{report.scamType || report.type || 'Cyber Report'}</span>
                  <span>{formatDate(getReportDate(report))}</span>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>

        <div className="glass w-full min-w-0 rounded-[20px] border border-white/10 p-4 shadow-xl shadow-black/10">
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">Threat Intel</p>
            <h2 className="mt-1 text-xl font-bold">Latest Cyber Security News</h2>
          </div>

          {newsLoading && (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="overflow-hidden rounded-[18px] border border-white/10 bg-white/5">
                  <div className="h-20 animate-pulse bg-slate-700/50" />
                  <div className="space-y-2 p-4">
                    <div className="h-4 w-1/3 animate-pulse rounded bg-slate-700/60" />
                    <div className="h-5 w-5/6 animate-pulse rounded bg-slate-700/60" />
                    <div className="h-4 w-full animate-pulse rounded bg-slate-700/60" />
                    <div className="h-4 w-2/3 animate-pulse rounded bg-slate-700/60" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!newsLoading && newsError && (
            <div className="rounded-[18px] border border-white/10 bg-white/5 p-5 text-center text-slate-300">
              No news available.
            </div>
          )}

          {!newsLoading && !newsError && (
            <div className="space-y-3">
              {newsArticles.map((article, index) => (
                <article
                  key={`${article.url}-${index}`}
                  className="grid overflow-hidden rounded-[18px] border border-white/10 bg-white/5 transition-all duration-300 hover:border-blue-300/30 hover:bg-white/10 sm:grid-cols-[132px_1fr]"
                >
                  <img
                    src={article.image || NEWS_PLACEHOLDER_IMAGE}
                    alt={article.title}
                    className="h-24 w-full object-cover sm:h-full"
                    onError={(event) => {
                      event.currentTarget.src = NEWS_PLACEHOLDER_IMAGE
                    }}
                  />
                  <div className="p-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-blue-300">
                      <span>{article.source || 'Cyber News'}</span>
                      <span className="text-slate-500">&middot;</span>
                      <span>{formatDate(article.publishedAt)}</span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold leading-snug">{truncateText(article.title, 82)}</h3>
                    <p className="mt-2 text-sm leading-5 text-slate-300">
                      {truncateText(article.description || 'Read the full cyber security update for more details.', 96)}
                    </p>
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary mt-3 inline-block text-sm"
                    >
                      Read Full Article
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
