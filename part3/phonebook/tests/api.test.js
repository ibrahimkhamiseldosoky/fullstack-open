const { test, before, after, beforeEach } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')

let mongod
let server
let baseUrl

const get = (path) => fetch(`${baseUrl}${path}`)

const post = (path, body) =>
  fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

const put = (path, body) =>
  fetch(`${baseUrl}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

before(async () => {
  mongod = await MongoMemoryServer.create()
  process.env.MONGODB_URI = mongod.getUri()

  const app = require('../app')
  const Person = require('../models/person')
  await Person.init()

  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

beforeEach(async () => {
  await mongoose.connection.db.collection('people').deleteMany({})
})

after(async () => {
  await new Promise((resolve) => server.close(resolve))
  await mongoose.disconnect()
  await mongod.stop()
})

test('an empty phonebook returns an empty list', async () => {
  const response = await get('/api/persons')
  assert.strictEqual(response.status, 200)
  assert.deepStrictEqual(await response.json(), [])
})

test('a valid person can be added', async () => {
  const response = await post('/api/persons', {
    name: 'Arto Hellas',
    number: '040-123456',
  })
  const body = await response.json()

  assert.strictEqual(response.status, 201)
  assert.strictEqual(body.name, 'Arto Hellas')
  assert.strictEqual(body.number, '040-123456')
  assert.ok(body.id)
  assert.strictEqual(body._id, undefined)
  assert.strictEqual(body.__v, undefined)

  const all = await (await get('/api/persons')).json()
  assert.strictEqual(all.length, 1)
})

test('a person without a name or a number is rejected', async () => {
  const noName = await post('/api/persons', { number: '040-123456' })
  assert.strictEqual(noName.status, 400)

  const noNumber = await post('/api/persons', { name: 'Arto Hellas' })
  assert.strictEqual(noNumber.status, 400)
})

test('a name shorter than three characters is rejected', async () => {
  const response = await post('/api/persons', { name: 'Ar', number: '040-123456' })
  assert.strictEqual(response.status, 400)

  const body = await response.json()
  assert.match(body.error, /at least 3 characters|minimum allowed length/)
})

test('a malformed phone number is rejected', async () => {
  for (const number of ['1234556', '1-22334455', '10-22-334455']) {
    const response = await post('/api/persons', {
      name: 'Ada Lovelace',
      number,
    })
    assert.strictEqual(response.status, 400, `${number} should be invalid`)
  }
})

test('a phone number is valid in both accepted forms', async () => {
  const short = await post('/api/persons', {
    name: 'Ada Lovelace',
    number: '09-1234556',
  })
  assert.strictEqual(short.status, 201)

  const long = await post('/api/persons', {
    name: 'Dan Abramov',
    number: '040-22334455',
  })
  assert.strictEqual(long.status, 201)
})

test('the name must be unique', async () => {
  await post('/api/persons', { name: 'Arto Hellas', number: '040-123456' })

  const duplicate = await post('/api/persons', {
    name: 'Arto Hellas',
    number: '040-999999',
  })

  assert.strictEqual(duplicate.status, 400)
  assert.deepStrictEqual(await duplicate.json(), {
    error: 'name must be unique',
  })
})

test('a single person can be fetched by id', async () => {
  const created = await (
    await post('/api/persons', { name: 'Arto Hellas', number: '040-123456' })
  ).json()

  const response = await get(`/api/persons/${created.id}`)
  assert.strictEqual(response.status, 200)
  assert.strictEqual((await response.json()).name, 'Arto Hellas')
})

test('fetching a person that does not exist returns 404', async () => {
  const response = await get('/api/persons/000000000000000000000000')
  assert.strictEqual(response.status, 404)
})

test('a malformatted id returns 400', async () => {
  const response = await get('/api/persons/someInvalidId')
  assert.strictEqual(response.status, 400)
  assert.deepStrictEqual(await response.json(), { error: 'malformatted id' })
})

test('a number can be updated with PUT', async () => {
  const created = await (
    await post('/api/persons', { name: 'Arto Hellas', number: '040-123456' })
  ).json()

  const response = await put(`/api/persons/${created.id}`, {
    name: 'Arto Hellas',
    number: '040-654321',
  })

  assert.strictEqual(response.status, 200)
  assert.strictEqual((await response.json()).number, '040-654321')
})

test('updating a person that does not exist returns 404', async () => {
  const response = await put('/api/persons/000000000000000000000000', {
    name: 'Nobody',
    number: '040-123456',
  })
  assert.strictEqual(response.status, 404)
})

test('updating to an invalid number is rejected', async () => {
  const created = await (
    await post('/api/persons', { name: 'Arto Hellas', number: '040-123456' })
  ).json()

  const response = await put(`/api/persons/${created.id}`, {
    name: 'Arto Hellas',
    number: '1234',
  })
  assert.strictEqual(response.status, 400)
})

test('a person can be deleted', async () => {
  const created = await (
    await post('/api/persons', { name: 'Arto Hellas', number: '040-123456' })
  ).json()

  const response = await fetch(`${baseUrl}/api/persons/${created.id}`, {
    method: 'DELETE',
  })
  assert.strictEqual(response.status, 204)

  const after = await get(`/api/persons/${created.id}`)
  assert.strictEqual(after.status, 404)
})

test('/info tells the size of the phonebook and the request time', async () => {
  await post('/api/persons', { name: 'Arto Hellas', number: '040-123456' })

  const response = await get('/info')
  const text = await response.text()

  assert.strictEqual(response.status, 200)
  assert.match(text, /Phonebook has info for 1 people/)
})

test('an unknown endpoint returns 404 with an error message', async () => {
  const response = await get('/api/unknown')
  assert.strictEqual(response.status, 404)
  assert.deepStrictEqual(await response.json(), { error: 'unknown endpoint' })
})
