import { Router } from 'express'
import { db } from '../db/index.js'
import { matieres } from '../db/schema.js'
import { eq } from 'drizzle-orm'

const router = Router()

router.get('/',        async (_, res) => res.json(await db.select().from(matieres)))

router.post('/',       async (req, res) => res.status(201).json((await db.insert(matieres).values(req.body).returning())[0]))

router.put('/:id',     async (req, res) => res.json((await db.update(matieres).set(req.body).where(eq(matieres.id, +req.params.id)).returning())[0]))

router.delete('/:id',  async (req, res) => { await db.delete(matieres).where(eq(matieres.id, +req.params.id)); res.json({ success: true }) })

export default router