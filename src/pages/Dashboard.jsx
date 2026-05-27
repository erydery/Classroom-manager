import { Users, BookOpen, UserX, Clock } from 'lucide-react'
import { api } from '../api/client'
import { useQuery } from '../hooks/useApi'
import StatCard from '../components/StatCard'

export default function Dashboard() {
  const { data: stats, loading } = useQuery(() => api.getStats())

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-base-content/50 text-sm mt-1">
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Élèves"      value={stats?.totalEleves}   icon={Users}   color="primary" />
        <StatCard title="Matières"    value={stats?.totalMatieres} icon={BookOpen} color="secondary" />
        <StatCard title="Absents auj" value={stats?.absents}       icon={UserX}   color="error"   sub="Aujourd'hui" />
        <StatCard title="Retards auj" value={stats?.retards}       icon={Clock}   color="warning" sub="Aujourd'hui" />
      </div>

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body">
          <h2 className="card-title text-base">Démarrage rapide</h2>
          <ul className="steps steps-vertical text-sm">
            <li className="step step-primary">Ajouter des élèves dans l'onglet Élèves</li>
            <li className="step step-primary">Créer les matières</li>
            <li className="step">Remplir l'emploi du temps</li>
            <li className="step">Prendre les présences chaque jour</li>
            <li className="step">Saisir les notes par trimestre</li>
          </ul>
        </div>
      </div>
    </div>
  )
}