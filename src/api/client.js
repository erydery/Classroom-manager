const BASE = '/api'

async function request(endpoint, options = {}) {
  const res = await fetch(`${BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `Erreur ${res.status}`)
  }
  return res.json()
}

export const api = {
  // Stats
  getStats: () => request('/stats'),

  // Élèves
  getEleves:    ()           => request('/eleves'),
  createEleve:  (data)       => request('/eleves', { method: 'POST', body: data }),
  updateEleve:  (id, data)   => request(`/eleves/${id}`, { method: 'PUT', body: data }),
  deleteEleve:  (id)         => request(`/eleves/${id}`, { method: 'DELETE' }),

  // Matières
  getMatieres:  ()           => request('/matieres'),
  createMatiere:(data)       => request('/matieres', { method: 'POST', body: data }),
  deleteMatiere:(id)         => request(`/matieres/${id}`, { method: 'DELETE' }),

  // Emploi du temps
  getEmploi:    ()           => request('/emploi-du-temps'),
  createCours:  (data)       => request('/emploi-du-temps', { method: 'POST', body: data }),
  deleteCours:  (id)         => request(`/emploi-du-temps/${id}`, { method: 'DELETE' }),

  // Présences
  getPresences: (date)       => request(`/presences?date=${date}`),
  setPresence:  (data)       => request('/presences', { method: 'POST', body: data }),

  // Notes
  getNotes:     (params)     => request(`/notes?${new URLSearchParams(params)}`),
  createNote:   (data)       => request('/notes', { method: 'POST', body: data }),
  deleteNote:   (id)         => request(`/notes/${id}`, { method: 'DELETE' }),
  getBulletin:  (id, trim)   => request(`/notes/bulletin/${id}?trimestre=${trim}`),
}