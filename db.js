import Database from 'better-sqlite3'

const db = new Database('users.db')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL
  )
`)

const { count } = db.prepare('SELECT COUNT(*) as count FROM users').get()
if (count === 0) {
  db.prepare('INSERT INTO users (name, email) VALUES (?, ?)').run('Иван', 'ivan@mail.com')
  db.prepare('INSERT INTO users (name, email) VALUES (?, ?)').run('Анна', 'anna@mail.com')
}

export default db
