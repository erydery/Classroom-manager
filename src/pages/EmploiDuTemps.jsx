import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { api } from '../api/client'
import { useQuery, useMutation } from '../hooks/useApi'
import { coursSchema } from '../schemas'

const JOURS = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi']
const HEURES = ['07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00']

export default function EmploiDuTemps() {
  const [showForm, setShowForm] = useState(false)
  const { data: cours, loading, refetch } = useQuery(() => api.getEmploi())
  const { data: matieres } = useQuery(() => api.getMatieres())
  const { mutate: deleteCours } = useMutation((id) => api.deleteCours(id))

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(coursSchema),
    defaultValues: { classe: '3ème A', coefficient: 1 },
  })

  const onSubmit = async (data) => {
    await api.createCours(data)
    reset()
    setShowForm(false)
    refetch()
  }

  // Groupe les cours par jour
  const parJour = JOURS.reduce((acc, j) => {
    acc[j] = (cours ?? []).filter(c => c.jour === j).sort((a, b) => a.heureDebut.localeCompare(b.heureDebut))
    return acc
  }, {})

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Emploi du temps</h1>
        <button className="btn btn-primary btn-sm gap-1" onClick={() => setShowForm(v => !v)}>
          <Plus className="w-4 h-4" /> Ajouter un cours
        </button>
      </div>

      {showForm && (
        <div className="card bg-base-100 shadow-sm">
          <div className="card-body p-4">
            <h3 className="font-semibold mb-3">Nouveau cours</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <label className="label"><span className="label-text text-xs">Matière</span></label>
                <select {...register('matiereId')} className="select select-bordered select-sm w-full">
                  <option value="">— choisir —</option>
                  {(matieres ?? []).map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                </select>
              </div>
              <div>
                <label className="label"><span className="label-text text-xs">Jour</span></label>
                <select {...register('jour')} className="select select-bordered select-sm w-full">
                  {JOURS.map(j => <option key={j}>{j}</option>)}
                </select>
              </div>
              <div>
                <label className="label"><span className="label-text text-xs">Classe</span></label>
                <input {...register('classe')} className="input input-bordered input-sm w-full" />
              </div>
              <div>
                <label className="label"><span className="label-text text-xs">Début</span></label>
                <select {...register('heureDebut')} className="select select-bordered select-sm w-full">
                  {HEURES.map(h => <option key={h}>{h}</option>)}
                </select>
              </div>
              <div>
                <label className="label"><span className="label-text text-xs">Fin</span></label>
                <select {...register('heureFin')} className="select select-bordered select-sm w-full">
                  {HEURES.map(h => <option key={h}>{h}</option>)}
                </select>
              </div>
              <div>
                <label className="label"><span className="label-text text-xs">Salle</span></label>
                <input {...register('salle')} className="input input-bordered input-sm w-full" placeholder="S01" />
              </div>
              <div className="col-span-full flex justify-end gap-2 pt-1">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowForm(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary btn-sm">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><span className="loading loading-spinner loading-lg text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {JOURS.map(jour => (
            <div key={jour} className="space-y-2">
              <h3 className="text-sm font-semibold text-center px-2 py-1 bg-base-100 rounded-lg shadow-sm">{jour}</h3>
              {parJour[jour].length === 0 && (
                <div className="text-center text-xs text-base-content/30 py-4">—</div>
              )}
              {parJour[jour].map(c => (
                <div key={c.id} className="card shadow-sm" style={{ borderLeft: `3px solid ${c.matiereCouleur}` }}>
                  <div className="card-body p-3">
                    <div className="flex items-start justify-between gap-1">
                      <div>
                        <p className="font-semibold text-xs">{c.matiereNom}</p>
                        <p className="text-xs text-base-content/50">{c.heureDebut} – {c.heureFin}</p>
                        {c.salle && <p className="text-xs text-base-content/40">Salle {c.salle}</p>}
                      </div>
                      <button className="btn btn-ghost btn-xs text-error" onClick={async () => { await deleteCours(c.id); refetch() }}>
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}