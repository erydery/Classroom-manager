import { Router } from 'express'
import { db } from '../db/index.js'
import { eleves } from '../db/schema.js'
import { eq, desc } from 'drizzle-orm'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const all = await db.select().from(eleves).orderBy(desc(eleves.createdAt))
    res.json(all)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.get('/:id', async (req, res) => {
  try {
    const [eleve] = await db.select().from(eleves).where(eq(eleves.id, +req.params.id))
    if (!eleve) return res.status(404).json({ error: 'Élève non trouvé' })
    res.json(eleve)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.post('/', async (req, res) => {
  try {
    const [created] = await db.insert(eleves).values(req.body).returning()
    res.status(201).json(created)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.put('/:id', async (req, res) => {
  try {
    const [updated] = await db.update(eleves)
      .set(req.body)
      .where(eq(eleves.id, +req.params.id))
      .returning()
    if (!updated) return res.status(404).json({ error: 'Élève non trouvé' })
    res.json(updated)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

router.delete('/:id', async (req, res) => {
  try {
    await db.delete(eleves).where(eq(eleves.id, +req.params.id))
    res.json({ success: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

export default router