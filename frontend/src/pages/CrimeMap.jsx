import { useMemo, useState } from 'react'
import MapCard from '../components/MapCard'
import SearchBar from '../components/SearchBar'
import FilterBar from '../components/FilterBar'
import crimeLocations from '../data/crimeLocations.json'

export default function CrimeMap() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const filtered = useMemo(() => {
    return crimeLocations.filter((item) => {
      const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase())
      const matchesFilter = filter === 'All' || item.severity === filter
      return matchesSearch && matchesFilter
    })
  }, [search, filter])

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Crime Heat Map</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <SearchBar value={search} onChange={setSearch} placeholder="Search incidents..." />
        <FilterBar options={['All', 'High', 'Medium', 'Low']} value={filter} onChange={setFilter} />
      </div>

      <MapCard />

      <div className="glass rounded-2xl p-6">
        <h2 className="mb-4 text-xl font-semibold">Recent Incidents</h2>
        <div className="space-y-3">
          {filtered.map((item) => (
            <div key={item.id} className="rounded-xl bg-white/5 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">{item.title}</h3>
                <span className="text-sm text-slate-400">{item.severity}</span>
              </div>
              <p className="mt-1 text-sm text-slate-300">
                Coordinates: {item.lat}, {item.lng}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
