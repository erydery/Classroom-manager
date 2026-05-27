import { Router } from 'express'
import { db } from '../db/index.js'
import { notes, eleves, matieres } from '../db/schema.js'
import { eq, and } from 'drizzle-orm'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const { eleveId, trimestre } = req.query
    let conditions = []
    if (eleveId)   conditions.push(eq(notes.eleveId,   +eleveId))
    if (trimestre) conditions.push(eq(notes.trimestre, +trimestre))

    const result = await db
      .select({
        id: notes.id,
        note: notes.note,
        coefficient: notes.coefficient,
        trimestre: notes.trimestre,
        commentaire: notes.commentaire,
        createdAt: notes.createdAt,
        eleveId: notes.eleveId,
        eleveNom: eleves.nom,
        elevePrenom: eleves.prenom,
        matiereId: notes.matiereId,
        matiereNom: matieres.nom,
        matiereCouleur: matieres.couleur,
      })
      .from(notes)
      .leftJoin(eleves,   eq(notes.eleveId,   eleves.id))
      .leftJoin(matieres, eq(notes.matiereId, matieres.id))
      .where(conditions.length ? and(...conditions) : undefined)
    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// Bulletin d'un élève pour un trimestre donné
// GET /notes/bulletin/:eleveId?trimestre=1
router.get('/bulletin/:eleveId', async (req, res) => {
  try {
    const { trimestre } = req.query
    const [eleve] = await db.select().from(eleves).where(eq(eleves.id, +req.params.eleveId))
    if (!eleve) return res.status(404).json({ error: 'Élève non trouvé' })

    const notesEleve = await db
      .select({ note: notes.note, coefficient: notes.coefficient, matiereNom: matieres.nom, matiereCouleur: matieres.couleur })
      .from(notes)
      .leftJoin(matieres, eq(notes.matiereId, matieres.id))
      .where(and(eq(notes.eleveId, +req.params.eleveId), eq(notes.trimestre, +trimestre)))

    // Calcul de la moyenne pondérée
    const total = notesEleve.reduce((s, n) => s + n.note * n.coefficient, 0)
    const coefs = notesEleve.reduce((s, n) => s + n.coefficient, 0)
    const moyenne = coefs > 0 ? (total / coefs).toFixed(2) : null

    res.json({ eleve, trimestre: +trimestre, notes: notesEleve, moyenne })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/',      async (req, res) => res.status(201).json((await db.insert(notes).values(req.body).returning())[0]))
router.put('/:id',    async (req, res) => res.json((await db.update(notes).set(req.body).where(eq(notes.id, +req.params.id)).returning())[0]))
router.delete('/:id', async (req, res) => { await db.delete(notes).where(eq(notes.id, +req.params.id)); res.json({ success: true }) })

export default router