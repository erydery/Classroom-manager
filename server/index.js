import express from 'express'
import cors from 'cors'
import { db } from './db/index.js'
import { eleves, presences, matieres } from './db/schema.js'
import { sql, eq } from 'drizzle-orm'
import elevesRoutes       from './routes/eleves.js'
import matieresRoutes     from './routes/matieres.js'
import emploiRoutes       from './routes/emploiDuTemps.js'
import presencesRoutes    from './routes/presences.js'
import notesRoutes        from './routes/notes.js'

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/eleves',          elevesRoutes)
app.use('/api/matieres',        matieresRoutes)
app.use('/api/emploi-du-temps', emploiRoutes)
app.use('/api/presences',       presencesRoutes)
app.use('/api/notes',           notesRoutes)

// Stats globales pour le dashboard
app.get('/api/stats', async (_, res) => {
  try {
    const [{ total: totalEleves }] = await db.select({ total: sql`count(*)` }).from(eleves)
    const [{ total: totalMatieres }] = await db.select({ total: sql`count(*)` }).from(matieres)
    const today = new Date().toISOString().split('T')[0]
    const presencesAuj = await db.select().from(presences).where(eq(presences.date, today))
    const absents = presencesAuj.filter(p => p.statut === 'absent').length
    const retards  = presencesAuj.filter(p => p.statut === 'retard').length
    res.json({ totalEleves, totalMatieres, absents, retards, presencesToday: presencesAuj.length })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

app.listen(3001, () => console.log('✅ API → http://localhost:3001'))