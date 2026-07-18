import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'
import { FaRobot, FaBell, FaMapMarkedAlt, FaShieldAlt } from 'react-icons/fa'
import FeatureCard from '../components/FeatureCard'
import statistics from '../data/statistics.json'

const NEWS_API_URL = 'http://localhost:5000/api/news'
const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><rect width="800" height="450" fill="%230f172a"/><rect x="80" y="70" width="640" height="310" rx="24" fill="%231e293b"/><path d="M400 120l130 55v78c0 82-55 128-130 157-75-29-130-75-130-157v-78l130-55z" fill="%2306b6d4"/><path d="M348 228l35 35 75-88" fill="none" stroke="%23e0f2fe" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><text x="400" y="340" text-anchor="middle" fill="%23cbd5e1" font-family="Arial" font-size="30" font-weight="700">Cyber Security News</text></svg>'

const getArticleTime = (article) => {
  const timestamp = new Date(article.publishedAt).getTime()
  return Number.isNaN(timestamp) ? 0 : timestamp
}

const getLatestArticles = (articles) =>
  articles
    .filter((article) => article?.title && article?.url)
    .sort((first, second) => getArticleTime(second) - getArticleTime(first))
    .slice(0, 6)

export default function Home() {
  const [newsArticles, setNewsArticles] = useState([])
  const [newsLoading, setNewsLoading] = useState(true)
  const [newsError, setNewsError] = useState(false)

  const features = [
    {
      icon: <FaRobot />,
      title: 'AI Scam Analysis',
      description: 'Detect suspicious calls and fraud patterns using smart frontend simulations.',
    },
    {
      icon: <FaBell />,
      title: 'Citizen Alerts',
      description: 'Real-time styled public warnings with pinning, reading, and categorization.',
    },
    {
      icon: <FaMapMarkedAlt />,
      title: 'Crime Heat Mapping',
      description: 'Interactive incident visualization using React Leaflet and sample markers.',
    },
    {
      icon: <FaShieldAlt />,
      title: 'Public Safety Dashboard',
      description: 'Analytics-driven dashboard for citizens, analysts, and administrators.',
    },
  ]

  useEffect(() => {
    const fetchCyberNews = async () => {
      try {
        const { data } = await axios.get(NEWS_API_URL)
        const articles = Array.isArray(data?.articles) ? getLatestArticles(data.articles) : []

        setNewsArticles(articles)
        setNewsError(!data?.success || articles.length === 0)
      } catch {
        setNewsArticles([])
        setNewsError(true)
      } finally {
        setNewsLoading(false)
      }
    }

    fetchCyberNews()
  }, [])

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

  return (
    <div>
      <section className="section grid min-h-[88vh] items-center gap-10 py-16 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <p className="mb-4 inline-block rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-sm text-blue-300">
            AI Powered Digital Public Safety Platform
          </p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Safer communities with <span className="gradient-text">AI-driven public protection</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-slate-300">
            SafeNet AI helps citizens detect fraud, report suspicious activity, track alerts, and access actionable cyber awareness tools in one modern platform.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/register" className="btn-primary">Start Free</Link>
            <Link to="/features" className="btn-secondary">Explore Features</Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-3xl p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-blue-500/10 p-5">
              <p className="text-slate-400">Protected Citizens</p>
              <h3 className="mt-2 text-3xl font-bold">{statistics.users.toLocaleString()}</h3>
            </div>
            <div className="rounded-2xl bg-cyan-500/10 p-5">
              <p className="text-slate-400">Reports Filed</p>
              <h3 className="mt-2 text-3xl font-bold">{statistics.reports.toLocaleString()}</h3>
            </div>
            <div className="rounded-2xl bg-indigo-500/10 p-5">
              <p className="text-slate-400">Active Alerts</p>
              <h3 className="mt-2 text-3xl font-bold">{statistics.alerts}</h3>
            </div>
            <div className="rounded-2xl bg-emerald-500/10 p-5">
              <p className="text-slate-400">Resolved Cases</p>
              <h3 className="mt-2 text-3xl font-bold">{statistics.resolvedCases}</h3>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="section py-16">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold">Platform Features</h2>
          <p className="mt-3 text-slate-300">Designed like a real startup-grade public safety product.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {features.map((item) => (
            <FeatureCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      <section className="section py-16">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold">Latest Cyber Security News</h2>
          <p className="mt-3 text-slate-300">Fresh updates on scams, breaches, fraud trends, and digital safety.</p>
        </div>

        {newsLoading && (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="glass overflow-hidden rounded-2xl">
                <div className="h-44 animate-pulse bg-slate-700/50" />
                <div className="space-y-4 p-5">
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
          <div className="glass rounded-2xl p-8 text-center text-slate-300">
            No cyber security news available.
          </div>
        )}

        {!newsLoading && !newsError && (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {newsArticles.map((article, index) => (
              <article key={`${article.url || article.title}-${index}`} className="glass flex overflow-hidden rounded-2xl">
                <div className="flex w-full flex-col">
                  <img
                    src={article.image || PLACEHOLDER_IMAGE}
                    alt={article.title || 'Cyber security news'}
                    className="h-44 w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.src = PLACEHOLDER_IMAGE
                    }}
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2 text-sm text-blue-300">
                      <span>{article.source || 'Cyber News'}</span>
                      <span className="text-slate-500">&middot;</span>
                      <span>{formatDate(article.publishedAt)}</span>
                    </div>
                    <h3 className="mt-3 text-xl font-semibold leading-snug">{article.title || 'Cyber security update'}</h3>
                    <p className="mt-3 line-clamp-3 flex-1 text-slate-300">
                      {article.description || 'Read the latest cyber security update and stay aware of emerging online threats.'}
                    </p>
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary mt-5 w-fit"
                    >
                      Read More
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section py-16">
        <div className="glass rounded-3xl p-8">
          <h2 className="text-3xl font-bold">How it works</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="font-semibold">1. Detect</h3>
              <p className="mt-2 text-slate-300">Upload suspicious content like calls, transcripts, or currency images.</p>
            </div>
            <div>
              <h3 className="font-semibold">2. Analyze</h3>
              <p className="mt-2 text-slate-300">Frontend AI simulation generates confidence scores, risks, and suggestions.</p>
            </div>
            <div>
              <h3 className="font-semibold">3. Act</h3>
              <p className="mt-2 text-slate-300">Report incidents, review alerts, and follow best-practice actions immediately.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
