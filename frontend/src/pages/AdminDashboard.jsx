import { useApp } from '../context/AppContext'
import Table from '../components/Table'
import StatCard from '../components/StatCard'
import { FaServer, FaUsersCog, FaFileSignature, FaBell } from 'react-icons/fa'

export default function AdminDashboard() {
  const { reports, alerts } = useApp()

  const users = [
    { id: 1, name: 'Aarav Mehta', role: 'Citizen', status: 'Active' },
    { id: 2, name: 'Neha Sharma', role: 'Admin', status: 'Active' },
  ]

  const activities = [
    { id: 1, activity: 'Alert approved', actor: 'Admin', time: '10 mins ago' },
    { id: 2, activity: 'Report escalated', actor: 'Moderator', time: '25 mins ago' },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Manage Users" value="248" subtitle="Platform-wide user accounts" icon={<FaUsersCog />} />
        <StatCard title="Manage Reports" value={reports.length} subtitle="Reports in queue" icon={<FaFileSignature />} />
        <StatCard title="Manage Alerts" value={alerts.length} subtitle="Published warnings" icon={<FaBell />} />
        <StatCard title="System Health" value="99.9%" subtitle="Frontend health indicator" icon={<FaServer />} />
      </div>

      <div className="glass rounded-2xl p-6">
        <h2 className="mb-4 text-xl font-semibold">Users</h2>
        <Table
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'role', label: 'Role' },
            { key: 'status', label: 'Status' },
          ]}
          data={users}
        />
      </div>

      <div className="glass rounded-2xl p-6">
        <h2 className="mb-4 text-xl font-semibold">Recent Activities</h2>
        <Table
          columns={[
            { key: 'activity', label: 'Activity' },
            { key: 'actor', label: 'Actor' },
            { key: 'time', label: 'Time' },
          ]}
          data={activities}
        />
      </div>
    </div>
  )
}
