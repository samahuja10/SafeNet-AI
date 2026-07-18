export default function ProfileCard({ user }) {
  return (
    <div className="glass rounded-2xl p-6">
      <img
        src={user.avatar}
        alt={user.name}
        className="mx-auto h-24 w-24 rounded-full border-4 border-blue-500 object-cover"
      />
      <h3 className="mt-4 text-center text-xl font-semibold">{user.name}</h3>
      <p className="text-center text-slate-400">{user.role}</p>
      <div className="mt-4 space-y-2 text-sm text-slate-300">
        <p>Email: {user.email}</p>
        <p>Phone: {user.phone}</p>
        <p>Location: {user.location}</p>
      </div>
    </div>
  )
}
