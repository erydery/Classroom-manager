import { db } from './index.js'
import { eleves, matieres, emploiDuTemps, presences, notes } from './schema.js'

const matieresData = [
  { nom: 'Mathématiques', couleur: '#4f46e5', enseignant: 'M. Dupont' },
  { nom: 'Français',      couleur: '#0891b2', enseignant: 'Mme Martin' },
  { nom: 'Histoire-Géo',  couleur: '#059669', enseignant: 'M. Bernard' },
  { nom: 'Anglais',       couleur: '#d97706', enseignant: 'Mme Wilson' },
  { nom: 'Sciences',      couleur: '#dc2626', enseignant: 'M. Leblanc' },
]

// Correction ici : Ajout de dateDeNaissance et telephone pour respecter le schéma
const elevesData = [
  { nom: 'Mbarga', prenom: 'Alice', classe: '3ème A', email: 'alice@ecole.cm', dateDeNaissance: '2011-04-12', telephone: '677654321' },
  { nom: 'Nkoulou', prenom: 'Bruno', classe: '3ème A', email: 'bruno@ecole.cm', dateDeNaissance: '2010-08-23', telephone: '699123456' },
  { nom: 'Atangana', prenom: 'Carole', classe: '3ème A', email: 'carole@ecole.cm', dateDeNaissance: '2011-11-05', telephone: '655887766' },
  { nom: "Eto'o", prenom: 'David', classe: '3ème A', email: 'david@ecole.cm', dateDeNaissance: '2010-01-30', telephone: '688334455' },
  { nom: 'Fouda', prenom: 'Emma', classe: '3ème A', email: 'emma@ecole.cm', dateDeNaissance: '2011-06-15', telephone: '666112233' },
]

async function seed() {
  console.log('🌱 Nettoyage des anciennes données...')
  // Optionnel mais recommandé : Évite les crashs de contrainte UNIQUE si tu relances le seed
  await db.delete(notes)
  await db.delete(presences)
  await db.delete(emploiDuTemps)
  await db.delete(eleves)
  await db.delete(matieres)

  console.log('🌱 Seeding...')
  const mats = await db.insert(matieres).values(matieresData).returning()
  const elevs = await db.insert(eleves).values(elevesData).returning()

  // Emploi du temps
  await db.insert(emploiDuTemps).values([
    { matiereId: mats[0].id, jour: 'Lundi',    heureDebut: '08:00', heureFin: '10:00', classe: '3ème A', salle: 'S01' },
    { matiereId: mats[1].id, jour: 'Lundi',    heureDebut: '10:00', heureFin: '12:00', classe: '3ème A', salle: 'S02' },
    { matiereId: mats[2].id, jour: 'Mardi',    heureDebut: '08:00', heureFin: '10:00', classe: '3ème A', salle: 'S01' },
    { matiereId: mats[3].id, jour: 'Mercredi', heureDebut: '10:00', heureFin: '12:00', classe: '3ème A', salle: 'S03' },
    { matiereId: mats[4].id, jour: 'Jeudi',    heureDebut: '14:00', heureFin: '16:00', classe: '3ème A', salle: 'S04' },
  ])

  // Présences aujourd'hui
  const today = new Date().toISOString().split('T')[0]
  await db.insert(presences).values(
    elevs.map((e, i) => ({ eleveId: e.id, date: today, statut: i === 1 ? 'absent' : 'present' }))
  )

  // Notes T1
  for (const eleve of elevs) {
    await db.insert(notes).values(
      mats.map(mat => ({
        eleveId: eleve.id,
        matiereId: mat.id,
        note: +(Math.random() * 8 + 10).toFixed(1),
        coefficient: 2,
        trimestre: 1,
      }))
    )
  }
  
  console.log('✅ Seed terminé avec succès !')
  process.exit(0)
}

seed()