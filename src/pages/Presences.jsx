import { useState } from 'react'
import { CheckCircle, XCircle, Clock } from 'lucide-react'
import { api } from '../api/client'
import { useQuery } from '../hooks/useApi'

const STATUTS = [
  { value: 'present', label: 'Présent',  icon: CheckCircle, color: 'text-success' },
  { value: 'absent',  label: 'Absent',   icon: XCircle,     color: 'text-error'   },
  { value: 'retard',  label: 'Retard',   icon: Clock,       color: 'text-warning' },
]

export default function Presences() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const { data: eleves, loading: loadingE } = useQuery(() => api.getEleves())
  const { data: presences, refetch } = useQuery(() => api.getPresences(date), [date])

  const getStatut = (eleveId) =>
    presences?.find(p => p.eleveId === eleveId)?.statut ?? null

  const setStatut = async (eleveId, statut) => {
    await api.setPresence({ eleveId, date, statut })
    refetch()
  }

  const stats = eleves ? {
    presents: eleves.filter(e => getStatut(e.id) === 'present').length,
    absents:  eleves.filter(e => getStatut(e.id) === 'absent').length,
    retards:  eleves.filter(e => getStatut(e.id) === 'retard').length,
    nonMarqués: eleves.filter(e => !getStatut(e.id)).length,
  } : null

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Présences</h1>
        <input
          type="date"
          className="input input-bordered input-sm"
          value={date}
          onChange={e => setDate(e.target.value)}
        />
      </div>

      {stats && (
        <div className="flex gap-3 flex-wrap">
          {[
            { label: 'Présents', count: stats.presents,   color: 'badge-success' },
            { label: 'Absents',  count: stats.absents,    color: 'badge-error'   },
            { label: 'Retards',  count: stats.retards,    color: 'badge-warning' },
            { label: 'Non marqués', count: stats.nonMarqués, color: 'badge-ghost' },
          ].map(s => (
            <div key={s.label} className={`badge ${s.color} gap-1 px-3 py-3 text-sm`}>
              {s.label} : <strong>{s.count}</strong>
            </div>
          ))}
        </div>
      )}

      {loadingE ? (
        <div className="flex justify-center py-12"><span className="loading loading-spinner loading-lg text-primary" /></div>
      ) : (
        <div className="card bg-base-100 shadow-sm overflow-hidden">
          <table className="table table-sm">
            <thead>
              <tr><th>Élève</th><th>Classe</th><th className="text-center">Statut</th></tr>
            </thead>
            <tbody>
              {(eleves ?? []).map(e => {
                const statut = getStatut(e.id)
                return (
                  <tr key={e.id} className={`hover ${statut === 'absent' ? 'bg-error/5' : statut === 'retard' ? 'bg-warning/5' : ''}`}>
                    <td className="font-medium">{e.prenom} {e.nom}</td>
                    <td><span className="badge badge-ghost badge-sm">{e.classe}</span></td>
                    <td>
                      <div className="flex gap-1 justify-center">
                        {STATUTS.map(({ value, label, icon: Icon, color }) => (
                          <button
                            key={value}
                            title={label}
                            onClick={() => setStatut(e.id, value)}
                            className={`btn btn-xs ${statut === value ? 'btn-neutral' : 'btn-ghost'} gap-1`}
                          >
                            <Icon className={`w-3.5 h-3.5 ${statut === value ? '' : color}`} />
                            <span className="hidden sm:inline">{label}</span>
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}