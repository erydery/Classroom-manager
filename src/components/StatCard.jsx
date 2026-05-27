export default function StatCard({ title, value, icon: Icon, color = 'primary', sub }) {
  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-base-content/50 mb-1">{title}</p>
            <p className="text-3xl font-bold">{value ?? '—'}</p>
            {sub && <p className="text-xs text-base-content/40 mt-1">{sub}</p>}
          </div>
          <div className={`p-2.5 rounded-xl bg-${color}/10`}>
            <Icon className={`w-5 h-5 text-${color}`} />
          </div>
        </div>
      </div>
    </div>
  )
}