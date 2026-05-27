import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2, FileText } from 'lucide-react'
import { api } from '../api/client'
import { useQuery, useMutation } from '../hooks/useApi'
import { noteSchema } from '../schemas'

export default function Notes() {
  const [tab, setTab]             = useState('saisie')   // 'saisie' | 'bulletin'
  const [trimestre, setTrimestre] = useState(1)
  const [bulletinEleve, setBulletinEleve] = useState(null)

  const { data: eleves }  = useQuery(() => api.getEleves())
  const { data: matieres } = useQuery(() => api.getMatieres())
  const { data: notes, loading, refetch } = useQuery(
    () => api.getNotes({ trimestre }), [trimestre]
  )
  const { data: bulletin, loading: loadingB } = useQuery(
    () => bulletinEleve ? api.getBulletin(bulletinEleve, trimestre) : Promise.resolve(null),
    [bulletinEleve, trimestre]
  )
  const { mutate: createNote }  = useMutation((data) => api.createNote(data))
  const { mutate: deleteNote }  = useMutation((id)   => api.deleteNote(id))

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(noteSchema),
    defaultValues: { coefficient: 1, trimestre },
  })

  const onSubmit = async (data) => {
    await createNote({ ...data, trimestre })
    reset({ coefficient: 1, trimestre })
    refetch()
  }

  const mention = (avg) => {
    if (avg >= 18) return { label: 'Excellent', color: 'badge-success' }
    if (avg >= 14) return { label: 'Bien', color: 'badge-info' }
    if (avg >= 10) return { label: 'Passable', color: 'badge-warning' }
    return { label: 'Insuffisant', color: 'badge-error' }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Notes & Bulletins</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-base-content/50">Trimestre</span>
          {[1,2,3].map(t => (
            <button key={t} className={`btn btn-sm ${trimestre === t ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTrimestre(t)}>T{t}</button>
          ))}
        </div>
      </div>

      <div className="tabs tabs-bordered">
        <button className={`tab ${tab === 'saisie' ? 'tab-active' : ''}`}   onClick={() => setTab('saisie')}>Saisie des notes</button>
        <button className={`tab ${tab === 'bulletin' ? 'tab-active' : ''}`} onClick={() => setTab('bulletin')}>Bulletins</button>
      </div>

      {tab === 'saisie' && (
        <div className="space-y-4">
          <div className="card bg-base-100 shadow-sm">
            <div className="card-body p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2"><Plus className="w-4 h-4" /> Ajouter une note</h3>
              <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div>
                  <label className="label"><span className="label-text text-xs">Élève</span></label>
                  <select {...register('eleveId')} className={`select select-bordered select-sm w-full ${errors.eleveId ? 'select-error' : ''}`}>
                    <option value="">— choisir —</option>
                    {(eleves ?? []).map(e => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label"><span className="label-text text-xs">Matière</span></label>
                  <select {...register('matiereId')} className={`select select-bordered select-sm w-full ${errors.matiereId ? 'select-error' : ''}`}>
                    <option value="">— choisir —</option>
                    {(matieres ?? []).map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label"><span className="label-text text-xs">Note /20</span></label>
                  <input type="number" step="0.5" min="0" max="20" {...register('note')} className={`input input-bordered input-sm w-full ${errors.note ? 'input-error' : ''}`} />
                </div>
                <div>
                  <label className="label"><span className="label-text text-xs">Coefficient</span></label>
                  <input type="number" step="0.5" min="0.5" max="5" {...register('coefficient')} className="input input-bordered input-sm w-full" />
                </div>
                <div className="col-span-full md:col-span-2">
                  <label className="label"><span className="label-text text-xs">Commentaire</span></label>
                  <input {...register('commentaire')} className="input input-bordered input-sm w-full" />
                </div>
                <div className="col-span-full flex justify-end">
                  <button type="submit" className="btn btn-primary btn-sm">Enregistrer</button>
                </div>
              </form>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-8"><span className="loading loading-spinner loading-lg text-primary" /></div>
          ) : (
            <div className="card bg-base-100 shadow-sm overflow-hidden">
              <table className="table table-sm">
                <thead>
                  <tr><th>Élève</th><th>Matière</th><th>Note</th><th>Coef.</th><th>Commentaire</th><th></th></tr>
                </thead>
                <tbody>
                  {(notes ?? []).length === 0 && (
                    <tr><td colSpan={6} className="text-center text-base-content/40 py-8">Aucune note pour ce trimestre</td></tr>
                  )}
                  {(notes ?? []).map(n => (
                    <tr key={n.id} className="hover">
                      <td className="font-medium">{n.elevePrenom} {n.eleveNom}</td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full inline-block" style={{ background: n.matiereCouleur }} />
                          {n.matiereNom}
                        </div>
                      </td>
                      <td>
                        <span className={`font-bold ${n.note >= 10 ? 'text-success' : 'text-error'}`}>{n.note}</span>
                        <span className="text-base-content/40">/20</span>
                      </td>
                      <td className="text-base-content/50">×{n.coefficient}</td>
                      <td className="text-xs text-base-content/50 max-w-[150px] truncate">{n.commentaire}</td>
                      <td>
                        <button className="btn btn-ghost btn-xs text-error" onClick={async () => { await deleteNote(n.id); refetch() }}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'bulletin' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <select
              className="select select-bordered select-sm"
              value={bulletinEleve ?? ''}
              onChange={e => setBulletinEleve(e.target.value || null)}
            >
              <option value="">Sélectionner un élève</option>
              {(eleves ?? []).map(e => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
            </select>
          </div>

          {loadingB && <div className="flex justify-center py-8"><span className="loading loading-spinner loading-lg text-primary" /></div>}

          {bulletin && !loadingB && (
            <div className="card bg-base-100 shadow-sm">
              <div className="card-body">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-primary" />
                    <div>
                      <h3 className="font-bold text-lg">{bulletin.eleve.prenom} {bulletin.eleve.nom}</h3>
                      <p className="text-sm text-base-content/50">{bulletin.eleve.classe} — Trimestre {bulletin.trimestre}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-primary">{bulletin.moyenne ?? '—'}</p>
                    <p className="text-xs text-base-content/50">Moyenne générale / 20</p>
                    {bulletin.moyenne && (
                      <span className={`badge ${mention(+bulletin.moyenne).color} mt-1`}>
                        {mention(+bulletin.moyenne).label}
                      </span>
                    )}
                  </div>
                </div>

                <table className="table table-sm">
                  <thead>
                    <tr><th>Matière</th><th>Note</th><th>Coef.</th><th>Points</th></tr>
                  </thead>
                  <tbody>
                    {bulletin.notes.map((n, i) => (
                      <tr key={i}>
                        <td>
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full" style={{ background: n.matiereCouleur }} />
                            {n.matiereNom}
                          </div>
                        </td>
                        <td className={`font-bold ${n.note >= 10 ? 'text-success' : 'text-error'}`}>{n.note}/20</td>
                        <td className="text-base-content/50">×{n.coefficient}</td>
                        <td className="text-base-content/70">{(n.note * n.coefficient).toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}