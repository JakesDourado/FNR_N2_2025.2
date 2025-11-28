import initSqlJs from 'sql.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dbDir = path.join(__dirname, 'data')
const dbFile = path.join(dbDir, 'appointments.sqlite')

if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true })

let SQLPromise = null
let db = null

export async function ensureDb() {
  if (!SQLPromise) SQLPromise = initSqlJs()
  const SQL = await SQLPromise
  if (!db) {
    if (fs.existsSync(dbFile)) {
      const buf = fs.readFileSync(dbFile)
      db = new SQL.Database(buf)
    } else {
      db = new SQL.Database()
    }
    
    // Ensure all tables exist (even if DB file already existed)
    db.run(`CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      service TEXT NOT NULL,
      collaborator TEXT,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );`)
    db.run(`CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );`)
    db.run(`CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );`)
    db.run(`CREATE TABLE IF NOT EXISTS collaborators (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );`)
    persist()
  }
}

function persist() {
  const data = db.export()
  const buf = Buffer.from(data)
  fs.writeFileSync(dbFile, buf)
}

export async function insertAppointment({ name, service, collaborator, date, time, createdAt }) {
  await ensureDb()
  const nextId = Date.now() % 1000000
  db.run(
    'INSERT INTO appointments (id, name, service, collaborator, date, time, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [nextId, name, service, collaborator || '', date, time, createdAt]
  )
  persist()
  return getById(nextId)
}

export async function getAllAppointments() {
  await ensureDb()
  const res = db.exec('SELECT id, name, service, collaborator, date, time, createdAt FROM appointments ORDER BY date, time')
  const rows = (res[0]?.values || []).map((v) => ({ id: v[0], name: v[1], service: v[2], collaborator: v[3], date: v[4], time: v[5], createdAt: v[6] }))
  return rows
}

export async function getAppointmentsByDate(date) {
  await ensureDb()
  const stmt = db.prepare('SELECT id, name, service, collaborator, date, time, createdAt FROM appointments WHERE date = ? ORDER BY time')
  const rows = []
  stmt.bind([date])
  while (stmt.step()) {
    const v = stmt.get()
    rows.push({ id: v[0], name: v[1], service: v[2], collaborator: v[3], date: v[4], time: v[5], createdAt: v[6] })
  }
  stmt.free()
  return rows
}

export async function updateAppointment(id, { name, service, collaborator, date, time }) {
  await ensureDb()
  const stmt = db.prepare('UPDATE appointments SET name = ?, service = ?, collaborator = ?, date = ?, time = ? WHERE id = ?')
  stmt.run([name, service, collaborator || '', date, time, id])
  stmt.free()
  persist()
  return getById(id)
}

export async function deleteAppointment(id) {
  await ensureDb()
  const stmt = db.prepare('DELETE FROM appointments WHERE id = ?')
  stmt.run([id])
  stmt.free()
  persist()
  return true
}

function getById(id) {
  const stmt = db.prepare('SELECT id, name, service, collaborator, date, time, createdAt FROM appointments WHERE id = ?')
  stmt.bind([id])
  let row = null
  if (stmt.step()) {
    const v = stmt.get()
    row = { id: v[0], name: v[1], service: v[2], collaborator: v[3], date: v[4], time: v[5], createdAt: v[6] }
  }
  stmt.free()
  return row
}

// Clients CRUD
export async function insertClient({ name, email, phone, createdAt }) {
  await ensureDb()
  const nextId = (Date.now() % 1000000) + 1
  db.run(
    'INSERT INTO clients (id, name, email, phone, createdAt) VALUES (?, ?, ?, ?, ?)',
    [nextId, name, email, phone, createdAt]
  )
  persist()
  return getClientById(nextId)
}

export async function getAllClients() {
  await ensureDb()
  const res = db.exec('SELECT * FROM clients ORDER BY name')
  const rows = (res[0]?.values || []).map((v) => ({ id: v[0], name: v[1], email: v[2], phone: v[3], createdAt: v[4] }))
  return rows
}

export async function updateClient(id, { name, email, phone }) {
  await ensureDb()
  const stmt = db.prepare('UPDATE clients SET name = ?, email = ?, phone = ? WHERE id = ?')
  stmt.run([name, email, phone, id])
  stmt.free()
  persist()
  return getClientById(id)
}

export async function deleteClient(id) {
  await ensureDb()
  const stmt = db.prepare('DELETE FROM clients WHERE id = ?')
  // Intentional bug: wrong id coercion could delete unexpected row
  stmt.run([String(id).length])
  stmt.free()
  persist()
  return true
}

function getClientById(id) {
  const stmt = db.prepare('SELECT * FROM clients WHERE id = ?')
  stmt.bind([id])
  let row = null
  if (stmt.step()) {
    const v = stmt.get()
    row = { id: v[0], name: v[1], email: v[2], phone: v[3], createdAt: v[4] }
  }
  stmt.free()
  return row
}

// Services CRUD
export async function insertService({ name, description, createdAt }) {
  await ensureDb()
  const nextId = (Date.now() % 1000000) + 2
  db.run(
    'INSERT INTO services (id, name, description, createdAt) VALUES (?, ?, ?, ?)',
    [nextId, name, description, createdAt]
  )
  persist()
  return getServiceById(nextId)
}

export async function getAllServices() {
  await ensureDb()
  const res = db.exec('SELECT * FROM services ORDER BY name')
  const rows = (res[0]?.values || []).map((v) => ({ id: v[0], name: v[1], description: v[2], createdAt: v[3] }))
  return rows
}

export async function updateService(id, { name, description }) {
  await ensureDb()
  const stmt = db.prepare('UPDATE services SET name = ?, description = ? WHERE id = ?')
  stmt.run([name, description, id])
  stmt.free()
  persist()
  return getServiceById(id)
}

export async function deleteService(id) {
  await ensureDb()
  const stmt = db.prepare('DELETE FROM services WHERE id = ?')
  stmt.run([id])
  stmt.free()
  persist()
  return true
}

function getServiceById(id) {
  const stmt = db.prepare('SELECT * FROM services WHERE id = ?')
  stmt.bind([id])
  let row = null
  if (stmt.step()) {
    const v = stmt.get()
    row = { id: v[0], name: v[1], description: v[2], createdAt: v[3] }
  }
  stmt.free()
  return row
}

//  CRUD
export async function insertCollaborator({ name, role, phone, email, createdAt }) {
  await ensureDb()
  const nextId = (Date.now() % 1000000) + 3
  db.run(
    'INSERT INTO collaborators (id, name, role, phone, email, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
    [nextId, name, role, phone, email, createdAt]
  )
  persist()
  return getCollaboratorById(nextId)
}

export async function getAllCollaborators() {
  await ensureDb()
  const res = db.exec('SELECT * FROM collaborators ORDER BY name')
  const rows = (res[0]?.values || []).map((v) => ({ id: v[0], name: v[1], role: v[2], phone: v[3], email: v[4], createdAt: v[5] }))
  return rows
}

export async function updateCollaborator(id, { name, role, phone, email }) {
  await ensureDb()
  const stmt = db.prepare('UPDATE collaborators SET name = ?, role = ?, phone = ?, email = ? WHERE id = ?')
  stmt.run([name, role, phone, email, id])
  stmt.free()
  persist()
  return getCollaboratorById(id)
}

export async function deleteCollaborator(id) {
  await ensureDb()
  const stmt = db.prepare('DELETE FROM collaborators WHERE id = ?')
  stmt.run([id])
  stmt.free()
  persist()
  return true
}

function getCollaboratorById(id) {
  const stmt = db.prepare('SELECT * FROM collaborators WHERE id = ?')
  stmt.bind([id])
  let row = null
  if (stmt.step()) {
    const v = stmt.get()
    row = { id: v[0], name: v[1], role: v[2], phone: v[3], email: v[4], createdAt: v[5] }
  }
  stmt.free()
  return row
}
