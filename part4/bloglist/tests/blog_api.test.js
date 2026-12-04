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
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

let mongod
let token

before(async () => {
  mongod = await MongoMemoryServer.create()
  await mongoose.connect(mongod.getUri())
})

after(async () => {
  await mongoose.disconnect()
  await mongod.stop()
})

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})
  await User.init()
  await Blog.init()

  const passwordHash = await bcrypt.hash('sekret', 10)
  const user = await User.create({
    username: 'root',
    name: 'Superuser',
    passwordHash,
  })

  const blogs = helper.initialBlogs.map((blog) => ({
    ...blog,
    user: user._id,
  }))
  const savedBlogs = await Blog.insertMany(blogs)

  user.blogs = savedBlogs.map((blog) => blog._id)
  await user.save()

  const login = await api
    .post('/api/login')
    .send({ username: 'root', password: 'sekret' })

  token = login.body.token
})

describe('when there are initially some blogs saved', () => {
  test('blogs are returned as json', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')

    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })

  test('the unique identifier of a blog is named id', async () => {
    const response = await api.get('/api/blogs')

    response.body.forEach((blog) => {
      assert.ok(blog.id)
      assert.strictEqual(blog._id, undefined)
    })
  })

  test('a blog contains the information of its creator', async () => {
    const response = await api.get('/api/blogs')

    assert.strictEqual(response.body[0].user.username, 'root')
    assert.strictEqual(response.body[0].user.passwordHash, undefined)
  })
})

describe('adding a blog', () => {
  test('a valid blog can be added', async () => {
    const newBlog = {
      title: 'async/await simplifies making async calls',
      author: 'Full Stack Open',
      url: 'https://fullstackopen.com/en/part4',
      likes: 3,
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const blogsAtEnd = await helper.blogsInDb()

    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)

    const titles = blogsAtEnd.map((blog) => blog.title)
    assert.ok(titles.includes(newBlog.title))

    assert.strictEqual(response.body.likes, 3)
    assert.strictEqual(response.body.user.username, 'root')

    const added = blogsAtEnd.find((blog) => blog.title === newBlog.title)
    assert.strictEqual(added.user.toString(), response.body.user.id)
  })

  test('the likes of a new blog default to zero', async () => {
    const newBlog = {
      title: 'A blog without likes',
      author: 'Full Stack Open',
      url: 'https://fullstackopen.com/en/part4',
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    assert.strictEqual(response.body.likes, 0)

    const blogsAtEnd = await helper.blogsInDb()
    const added = blogsAtEnd.find((blog) => blog.title === newBlog.title)
    assert.strictEqual(added.likes, 0)
  })

  test('a blog without a title is not added', async () => {
    const newBlog = {
      author: 'Full Stack Open',
      url: 'https://fullstackopen.com/en/part4',
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('a blog without a url is not added', async () => {
    const newBlog = {
      title: 'A blog without a url',
      author: 'Full Stack Open',
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('adding a blog fails with 401 if no token is provided', async () => {
    const newBlog = {
      title: 'A blog added without a token',
      author: 'Full Stack Open',
      url: 'https://fullstackopen.com/en/part4',
    }

    await api.post('/api/blogs').send(newBlog).expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })
})

describe('deleting a blog', () => {
  test('a blog can be deleted by the user who created it', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const blogsAtEnd = await helper.blogsInDb()

    assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1)

    const ids = blogsAtEnd.map((blog) => blog.id)
    assert.ok(!ids.includes(blogToDelete.id))
  })

  test('a blog cannot be deleted by another user', async () => {
    const passwordHash = await bcrypt.hash('other', 10)
    await User.create({ username: 'other', name: 'Other', passwordHash })

    const login = await api
      .post('/api/login')
      .send({ username: 'other', password: 'other' })

    const blogToDelete = (await helper.blogsInDb())[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('deleting a blog fails with 401 if no token is provided', async () => {
    const blogToDelete = (await helper.blogsInDb())[0]

    await api.delete(`/api/blogs/${blogToDelete.id}`).expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('deleting a blog that does not exist returns 404', async () => {
    const id = await helper.nonExistingId()

    await api
      .delete(`/api/blogs/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404)
  })
})

describe('updating a blog', () => {
  test('the likes of a blog can be updated', async () => {
    const blogToUpdate = (await helper.blogsInDb())[0]

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send({ likes: blogToUpdate.likes + 100 })
      .expect(200)

    assert.strictEqual(response.body.likes, blogToUpdate.likes + 100)

    const blogsAtEnd = await helper.blogsInDb()
    const updated = blogsAtEnd.find((blog) => blog.id === blogToUpdate.id)
    assert.strictEqual(updated.likes, blogToUpdate.likes + 100)
  })

  test('updating a blog that does not exist returns 404', async () => {
    const id = await helper.nonExistingId()

    await api.put(`/api/blogs/${id}`).send({ likes: 1 }).expect(404)
  })
})
