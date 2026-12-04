process.env.NODE_ENV = 'test'
process.env.SECRET = 'test-secret'

const { test, before, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const { MongoMemoryServer } = require('mongodb-memory-server')
const bcrypt = require('bcryptjs')
const app = require('../app')
const helper = require('./test_helper')
const User = require('../models/user')

const api = supertest(app)

let mongod

before(async () => {
  mongod = await MongoMemoryServer.create()
  await mongoose.connect(mongod.getUri())
})

after(async () => {
  await mongoose.disconnect()
  await mongod.stop()
})

beforeEach(async () => {
  await User.deleteMany({})
  await User.init()

  const passwordHash = await bcrypt.hash('sekret', 10)
  await User.create({ username: 'root', name: 'Superuser', passwordHash })
})

describe('when there is initially one user in db', () => {
  test('users are returned as json without the password hash', async () => {
    const response = await api
      .get('/api/users')
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.length, 1)
    assert.strictEqual(response.body[0].username, 'root')
    assert.strictEqual(response.body[0].passwordHash, undefined)
  })

  test('creation succeeds with a fresh username', async () => {
    const usersAtStart = await helper.usersInDb()

    const newUser = {
      username: 'mluukkai',
      name: 'Matti Luukkainen',
      password: 'salainen',
    }

    await api
      .post('/api/users')
      .send(newUser)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()

    assert.strictEqual(usersAtEnd.length, usersAtStart.length + 1)

    const usernames = usersAtEnd.map((user) => user.username)
    assert.ok(usernames.includes(newUser.username))

    const created = usersAtEnd.find(
      (user) => user.username === newUser.username
    )
    assert.strictEqual(created.passwordHash, undefined)
  })

  test('creation fails with proper statuscode and message if username already taken', async () => {
    const usersAtStart = await helper.usersInDb()

    const newUser = {
      username: 'root',
      name: 'Superuser',
      password: 'salainen',
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)
      .expect('Content-Type', /application\/json/)

    assert.ok(result.body.error.includes('to be unique'))

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('creation fails if the username is shorter than three characters', async () => {
    const newUser = { username: 'ml', name: 'Too Short', password: 'salainen' }

    const result = await api.post('/api/users').send(newUser).expect(400)

    assert.ok(result.body.error.includes('username'))
  })

  test('creation fails if the password is shorter than three characters', async () => {
    const newUser = { username: 'shortpass', password: 'sa' }

    const result = await api.post('/api/users').send(newUser).expect(400)

    assert.ok(result.body.error.includes('password'))
  })

  test('creation fails if the password is missing', async () => {
    const newUser = { username: 'nopassword' }

    const result = await api.post('/api/users').send(newUser).expect(400)

    assert.ok(result.body.error.includes('password'))
  })

  test('creation fails if the username is missing', async () => {
    const newUser = { password: 'salainen' }

    const result = await api.post('/api/users').send(newUser).expect(400)

    assert.ok(result.body.error.includes('username'))
  })
})
