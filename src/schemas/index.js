import { z } from 'zod'

export const eleveSchema = z.object({
  nom:           z.string().min(2, 'Minimum 2 caractères'),
  prenom:        z.string().min(2, 'Minimum 2 caractères'),
  classe:        z.string().min(1, 'La classe est requise'),
  dateNaissance: z.string().optional(),
  email:         z.string().email('Email invalide').optional().or(z.literal('')),
  telephone:     z.string().optional(),
})

export const noteSchema = z.object({
  eleveId:     z.coerce.number().int().positive('Choisissez un élève'),
  matiereId:   z.coerce.number().int().positive('Choisissez une matière'),
  note:        z.coerce.number().min(0, 'Min 0').max(20, 'Max 20'),
  coefficient: z.coerce.number().min(0.5).max(5).default(1),
  trimestre:   z.coerce.number().int().min(1).max(3),
  commentaire: z.string().optional(),
})

export const coursSchema = z.object({
  matiereId:  z.coerce.number().int().positive(),
  jour:       z.enum(['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi']),
  heureDebut: z.string().min(1),
  heureFin:   z.string().min(1),
  classe:     z.string().min(1),
  salle:      z.string().optional(),
})