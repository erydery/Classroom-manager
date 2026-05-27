import { integer, sqliteTable, text, real } from "drizzle-orm/sqlite-core";

export const eleves = sqliteTable('eleves', {
  // Correction ici : Syntaxe correcte pour l'auto-incrémentation en SQLite
  id: integer("id").primaryKey({ autoIncrement: true }),
  nom: text("nom").notNull(),
  prenom: text('prenom').notNull(),
  classe: text('classe').notNull(), // Correction : Ajout des parenthèses ()
  dateDeNaissance: text('dateDeNaissance').notNull(),
  email: text('email').notNull().unique(),
  telephone: text('telephone').notNull().unique(),
  createdAt: text('creer_le').$defaultFn(() => new Date().toISOString()) // Correction mineure de nommage
})

export const matieres = sqliteTable('matieres', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nom: text('nom').notNull(),
  couleur: text('couleur').notNull().default('#4f46e5'),
  enseignant: text('enseignant'),
})

export const emploiDuTemps = sqliteTable('emploi_du_temps', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  matiereId: integer('matiere_id').references(() => matieres.id, { onDelete: 'cascade' }),
  jour: text('jour').notNull(),      // 'Lundi' | 'Mardi' | ...
  heureDebut: text('heure_debut').notNull(),
  heureFin: text('heure_fin').notNull(),
  classe: text('classe').notNull(),
  salle: text('salle'),
})

export const presences = sqliteTable('presences', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  eleveId: integer('eleve_id').references(() => eleves.id, { onDelete: 'cascade' }),
  date: text('date').notNull(),       // format 'YYYY-MM-DD'
  statut: text('statut').notNull(),   // 'present' | 'absent' | 'retard'
  motif: text('motif'),
})

export const notes = sqliteTable('notes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  eleveId: integer('eleve_id').references(() => eleves.id, { onDelete: 'cascade' }),
  matiereId: integer('matiere_id').references(() => matieres.id, { onDelete: 'cascade' }),
  note: real('note').notNull(), // Fonctionne maintenant grâce à l'import de 'real' en haut
  coefficient: real('coefficient').notNull().default(1),
  trimestre: integer('trimestre').notNull(), // 1 | 2 | 3
  commentaire: text('commentaire'),
  createdAt: text('created_at').$defaultFn(() => new Date().toISOString()),
})