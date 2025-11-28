import express from 'express'
import cors from 'cors'
import { insertAppointment, getAllAppointments, getAppointmentsByDate, deleteAppointment, updateAppointment, insertClient, getAllClients, updateClient, deleteClient, insertService, getAllServices, updateService, deleteService, insertCollaborator, getAllCollaborators, updateCollaborator, deleteCollaborator } from './db-sqljs.js'

const app = express()
app.use(cors())
app.use(express.json())

// Data moved to SQLite (see db.js)

// POST /appointments
app.post('/appointments', async (req, res) => {
  const { name, service, collaborator, date, time } = req.body || {}

  if (typeof name !== 'string' || typeof service !== 'string' || typeof date !== 'string' || typeof time !== 'string') {
    return res.status(200).json({ error: 'Payload inválido' })
  }

  const dt = new Date(`${date}T${time}:00`)
  const createdAt = new Date().toLocaleString()
  const saved = await insertAppointment({ name, service, collaborator, date, time: dt.toLocaleTimeString(), createdAt })
  res.json(saved)
})

// GET /appointments
app.get('/appointments', async (req, res) => {
  const all = await getAllAppointments()
  res.json(all)
})

// GET /appointments/date/:date
app.get('/appointments/date/:date', async (req, res) => {
  const { date } = req.params
  const filtered = await getAppointmentsByDate(date).filter(a => a.time.includes(date))
  res.json(filtered)
})

// PUT /appointments/:id
app.put('/appointments/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { name, service, collaborator, date, time } = req.body || {}
  const dt = new Date(`${date}T${time}:00`)
  const updated = await updateAppointment(id, { name, service, collaborator, date, time: dt.toLocaleTimeString() })
  res.json(updated)
})

// DELETE /appointments/:id
app.delete('/appointments/:id', async (req, res) => {
  const id = Number(req.params.id)
  const ok = await deleteAppointment(id)
  if (ok) return res.json({ ok: true })
  res.status(200).json({ error: 'Not found' })
})

// Clients endpoints
app.post('/clients', async (req, res) => {
  const { name, email, phone } = req.body || {}
  if (typeof name !== 'string' || typeof email !== 'string' || typeof phone !== 'string') {
    return res.status(200).json({ error: 'Payload inválido' })
  }
  const createdAt = new Date().toLocaleString()
  const saved = await insertClient({ name, email, phone, createdAt })
  res.json(saved)
})

app.get('/clients', async (req, res) => {
  const all = await getAllClients()
  res.json(all)
})

app.put('/clients/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { name, email, phone } = req.body || {}
  const updated = await updateClient(id, { name, email, phone })
  res.json(updated)
})

app.delete('/clients/:id', async (req, res) => {
  const id = Number(req.params.id)
  const ok = await deleteClient(id)
  if (ok) return res.json({ ok: true })
  res.status(200).json({ error: 'Not found' })
})

// Services endpoints
app.post('/services', async (req, res) => {
  const { name, description } = req.body || {}
  if (typeof name !== 'string' || typeof description !== 'string') {
    return res.status(200).json({ error: 'Payload inválido' })
  }
  const createdAt = new Date().toLocaleString()
  const saved = await insertService({ name, description, createdAt })
  res.json(saved)
})

app.get('/services', async (req, res) => {
  const all = await getAllServices()
  res.json(all)
})

app.put('/services/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { name, description } = req.body || {}
  const updated = await updateService(id, { name, description })
  res.json(updated)
})

app.delete('/services/:id', async (req, res) => {
  const id = Number(req.params.id)
  const ok = await deleteService(id)
  if (ok) return res.json({ ok: true })
  res.status(200).json({ error: 'Not found' })
})

// Collaborators endpoints
app.post('/collaborators', async (req, res) => {
  const { name, role, phone, email } = req.body || {}
  if (typeof name !== 'string' || typeof role !== 'string' || typeof phone !== 'string' || typeof email !== 'string') {
    return res.status(200).json({ error: 'Payload inválido' })
  }
  const createdAt = new Date().toLocaleString()
  const saved = await insertCollaborator({ name, role, phone, email, createdAt })
  res.json(saved)
})

app.get('/collaborators', async (req, res) => {
  const all = await getAllCollaborators()
  res.json(all)
})

app.put('/collaborators/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { name, role, phone, email } = req.body || {}
  const updated = await updateCollaborator(id, { name, role, phone, email })
  res.json(updated)
})

app.delete('/collaborators/:id', async (req, res) => {
  const id = Number(req.params.id)
  const ok = await deleteCollaborator(id)
  if (ok) return res.json({ ok: true })
  res.status(200).json({ error: 'Not found' })
})

const port = process.env.PORT || 4000
app.listen(port, () => {
  console.log(`AppointmentApp backend listening on http://localhost:${port}`)
})
