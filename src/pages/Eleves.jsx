import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { api } from '../api/client'
import { useQuery, useMutation } from '../hooks/useApi'
import { eleveSchema } from '../schemas'

function EleveModal({ eleve, onClose, onSaved }) {
  const isEdit = !!eleve
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(eleveSchema),
    defaultValues: eleve ?? {},
  })
  const { mutate, loading } = useMutation(
    (data) => isEdit ? api.updateEleve(eleve.id, data) : api.createEleve(data)
  )

  const onSubmit = async (data) => {
    await mutate(data)
    onSaved()
  }

  return (
    <dialog className="modal modal-open">
      <div className="modal-box">
        <h3 className="font-bold text-lg mb-4">{isEdit ? 'Modifier' : 'Ajouter'} un élève</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {[['nom','Nom'],['prenom','Prénom']].map(([field, label]) => (
              <div key={field}>
                <label className="label"><span className="label-text text-xs">{label}</span></label>
                <input {...register(field)} className={`input input-bordered input-sm w-full ${errors[field] ? 'input-error' : ''}`} />
                {errors[field] && <p className="text-error text-xs mt-1">{errors[field].message}</p>}
              </div>
            ))}
          </div>
          <div>
            <label className="label"><span className="label-text text-xs">Classe</span></label>
            <input {...register('classe')} className="input input-bordered input-sm w-full" placeholder="3ème A" />
            {errors.classe && <p className="text-error text-xs mt-1">{errors.classe.message}</p>}
          </div>
          <div>
            <label className="label"><span className="label-text text-xs">Email</span></label>
            <input {...register('email')} type="email" className="input input-bordered input-sm w-full" />
            {errors.email && <p className="text-error text-xs mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label"><span className="label-text text-xs">Téléphone</span></label>
            <input {...register('telephone')} className="input input-bordered input-sm w-full" />
          </div>
          <div className="modal-action">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
              {loading && <span className="loading loading-spinner loading-xs" />}
              {isEdit ? 'Enregistrer' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </dialog>
  )
}

export default function Eleves() {
  const [modal, setModal]   = useState(null) // null | 'add' | eleve object
  const [search, setSearch] = useState('')
  const { data: elevesData, loading, refetch } = useQuery(() => api.getEleves())
  const { mutate: deleteEleve } = useMutation((id) => api.deleteEleve(id))

  const eleves = (elevesData ?? []).filter(e =>
    `${e.nom} ${e.prenom}`.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet élève ?')) return
    await deleteEleve(id)
    refetch()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Élèves</h1>
        <button className="btn btn-primary btn-sm gap-1" onClick={() => setModal('add')}>
          <Plus className="w-4 h-4" /> Ajouter
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/40" />
        <input
          className="input input-bordered input-sm w-full pl-9"
          placeholder="Rechercher un élève..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><span className="loading loading-spinner loading-lg text-primary" /></div>
      ) : (
        <div className="card bg-base-100 shadow-sm overflow-hidden">
          <table className="table table-sm">
            <thead>
              <tr>
                <th>Nom</th><th>Prénom</th><th>Classe</th><th>Email</th><th></th>
              </tr>
            </thead>
            <tbody>
              {eleves.length === 0 && (
                <tr><td colSpan={5} className="text-center text-base-content/40 py-8">Aucun élève trouvé</td></tr>
              )}
              {eleves.map(e => (
                <tr key={e.id} className="hover">
                  <td className="font-medium">{e.nom}</td>
                  <td>{e.prenom}</td>
                  <td><span className="badge badge-ghost badge-sm">{e.classe}</span></td>
                  <td className="text-base-content/50 text-xs">{e.email}</td>
                  <td>
                    <div className="flex gap-1 justify-end">
                      <button className="btn btn-ghost btn-xs" onClick={() => setModal(e)}>
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button className="btn btn-ghost btn-xs text-error" onClick={() => handleDelete(e.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <EleveModal
          eleve={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); refetch() }}
        />
      )}
    </div>
  )
}