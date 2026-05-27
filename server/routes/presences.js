import { Router } from 'express'
import { db } from '../db/index.js'
import { presences, eleves } from '../db/schema.js'
import { eq, and } from 'drizzle-orm'

const router = Router()

// GET /presences?date=2025-01-15
router.get('/', async (req, res) => {
  try {
    const { date } = req.query
    const query = db
      .select({
        id: presences.id,
        date: presences.date,
        statut: presences.statut,
        motif: presences.motif,
        eleveId: presences.eleveId,
        nom: eleves.nom,
        prenom: eleves.prenom,
        classe: eleves.classe,
      })
      .from(presences)
      .leftJoin(eleves, eq(presences.eleveId, eleves.id))

    if (date) query.where(eq(presences.date, date))
    res.json(await query)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// POST ou mise à jour si déjà existant pour ce couple (eleveId, date)
router.post('/', async (req, res) => {
  try {
    const { eleveId, date, statut, motif } = req.body
    const [existing] = await db.select().from(presences)
      .where(and(eq(presences.eleveId, eleveId), eq(presences.date, date)))

    let result
    if (existing) {
      ;[result] = await db.update(presences).set({ statut, motif })
        .where(eq(presences.id, existing.id)).returning()
    } else {
      ;[result] = await db.insert(presences).values({ eleveId, date, statut, motif }).returning()
    }
    res.status(201).json(result)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.put('/:id',    async (req, res) => res.json((await db.update(presences).set(req.body).where(eq(presences.id, +req.params.id)).returning())[0]))
router.delete('/:id', async (req, res) => { await db.delete(presences).where(eq(presences.id, +req.params.id)); res.json({ success: true }) })

export default router