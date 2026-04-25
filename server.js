import Fastify from 'fastify'
import fastifyStatic from '@fastify/static'
import { fileURLToPath } from 'url'
import path from 'path'
import fastifyView from '@fastify/view'
import pug from 'pug'
import formbody from '@fastify/formbody'
import db from './db.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const fastify = Fastify({ logger: true })

fastify.register(fastifyStatic, {
  root: path.join(__dirname, 'public'),
})

fastify.register(formbody)

fastify.register(fastifyView, {
  engine: { pug },
  root: path.join(__dirname, 'views')
})

fastify.get('/', (req, reply) => {
  reply.redirect('/users')
})

fastify.get('/api', async () => {
  return 'Запрос прошел успешно'
})

fastify.get('/users', (req, reply) => {
  const users = db.prepare('SELECT * FROM users').all()
  return reply.view('users.pug', { users })
})

fastify.get('/users/create', (req, reply) => {
  return reply.view('create.pug')
})

fastify.post('/users', (req, reply) => {
  const { name, email } = req.body
  db.prepare('INSERT INTO users (name, email) VALUES (?, ?)').run(name, email)
  reply.redirect('/users')
})

fastify.get('/users/:id/edit', (req, reply) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id)
  if (!user) return reply.code(404).send('Пользователь не найден')
  return reply.view('edit.pug', { user })
})

fastify.post('/users/:id/edit', (req, reply) => {
  const { name, email } = req.body
  db.prepare('UPDATE users SET name = ?, email = ? WHERE id = ?').run(name, email, req.params.id)
  reply.redirect('/users')
})

fastify.post('/users/:id/delete', (req, reply) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id)
  reply.redirect('/users')
})

const start = async () => {
  try {
    await fastify.listen({ port: 3000 })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()
