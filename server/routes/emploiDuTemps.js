import { Router } from 'express'
import { db } from '../db/index.js'
import { emploiDuTemps, matieres } from '../db/schema.js'
import { eq } from 'drizzle-orm'

const router = Router()

router.get('/', async (_, res) => {
  try {
    // JOIN matieres pour avoir le nom et la couleur dans la réponse
    const result = await db
      .select({
        id: emploiDuTemps.id,
        jour: emploiDuTemps.jour,
        heureDebut: emploiDuTemps.heureDebut,
        heureFin: emploiDuTemps.heureFin,
        classe: emploiDuTemps.classe,
        salle: emploiDuTemps.salle,
        matiereId: emploiDuTemps.matiereId,
        matiereNom: matieres.nom,
        matiereCouleur: matieres.couleur,
        enseignant: matieres.enseignant,
      })
      .from(emploiDuTemps)
      .leftJoin(matieres, eq(emploiDuTemps.matiereId, matieres.id))
    res.json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/',      async (req, res) => res.status(201).json((await db.insert(emploiDuTemps).values(req.body).returning())[0]))
router.put('/:id',    async (req, res) => res.json((await db.update(emploiDuTemps).set(req.body).where(eq(emploiDuTemps.id, +req.params.id)).returning())[0]))
router.delete('/:id', async (req, res) => { await db.delete(emploiDuTemps).where(eq(emploiDuTemps.id, +req.params.id)); res.json({ success: true }) })

export default router