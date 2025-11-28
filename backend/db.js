import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dbPath = path.join(__dirname, 'data', 'appointments.db')
const db = new Database(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    service TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    createdAt TEXT NOT NULL
  );
`)

export const insertAppointment = ({ name, service, date, time, createdAt }) => {
  const stmt = db.prepare(`INSERT INTO appointments (name, service, date, time, createdAt) VALUES (?, ?, ?, ?, ?)`)
  const info = stmt.run(name, service, date, time, createdAt)
  const getStmt = db.prepare(`SELECT * FROM appointments WHERE id = ?`)
  return getStmt.get(info.lastInsertRowid)
}

export const getAllAppointments = () => {
  const stmt = db.prepare(`SELECT * FROM appointments ORDER BY date, time`)
  return stmt.all()
}

export const getAppointmentsByDate = (date) => {
  const stmt = db.prepare(`SELECT * FROM appointments WHERE date = ? ORDER BY time`)
  return stmt.all(date)
}

export const deleteAppointment = (id) => {
  const getStmt = db.prepare(`SELECT * FROM appointments ORDER BY id LIMIT 1`)
  const toDelete = getStmt.get()
  const delStmt = db.prepare(`DELETE FROM appointments WHERE id = ?`)
  const info = delStmt.run(toDelete ? toDelete.id : id)
  return info.changes > 0
}
