import { useEffect, useState } from 'react'
import { Routes, Route, Link, useNavigate, useParams, Navigate } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'

import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import BlogList from './components/BlogList'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const BlogView = ({ blogs, user, onLike, onDelete }) => {
  const id = useParams().id
  const blog = blogs.find((blog) => blog.id === id)

  if (!blog) {
    return <p>blog not found</p>
  }

  return <Blog blog={blog} user={user} onLike={onLike} onDelete={onDelete} />
}

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    blogService.getAll().then((blogs) => setBlogs(blogs))
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')

    if (loggedUserJSON) {
      const loggedUser = JSON.parse(loggedUserJSON)
      setUser(loggedUser)
      blogService.setToken(loggedUser.token)
    }
  }, [])

  const notify = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 5000)
  }

  const handleLogin = async ({ username, password }) => {
    try {
      const loggedUser = await loginService.login({ username, password })

      window.localStorage.setItem(
        'loggedBlogappUser',
        JSON.stringify(loggedUser)
      )
      blogService.setToken(loggedUser.token)
      setUser(loggedUser)
      notify(`${loggedUser.name} logged in`)
      navigate('/')
    } catch {
      notify('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    blogService.setToken(null)
    setUser(null)
    navigate('/')
  }

  const addBlog = async (blogObject) => {
    try {
      const savedBlog = await blogService.create(blogObject)
      setBlogs(blogs.concat(savedBlog))
      notify(`a new blog ${savedBlog.title} by ${savedBlog.author} added`)
      navigate('/')
      return true
    } catch (error) {
      const message =
        error.response?.data?.error ?? 'could not add the blog'
      notify(message, 'error')
      return false
    }
  }

  const addLike = async (blog) => {
    try {
      const updatedBlog = await blogService.update(blog.id, {
        title: blog.title,
        author: blog.author,
        url: blog.url,
        user: blog.user?.id,
        likes: blog.likes + 1,
      })

      setBlogs(blogs.map((b) => (b.id === blog.id ? updatedBlog : b)))
    } catch {
      notify('could not update the blog', 'error')
    }
  }

  const removeBlog = async (blog) => {
    const confirmed = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}?`
    )
    if (!confirmed) {
      return
    }

    try {
      await blogService.remove(blog.id)
      setBlogs(blogs.filter((b) => b.id !== blog.id))
      notify(`blog ${blog.title} removed`)
      navigate('/')
    } catch {
      notify('only the creator can delete the blog', 'error')
    }
  }

  return (
    <Container>
      <AppBar position="static">
        <Toolbar>
          <Button color="inherit" component={Link} to="/">
            blogs
          </Button>
          {user && (
            <Button color="inherit" component={Link} to="/create">
              create new
            </Button>
          )}
          {!user && (
            <Button color="inherit" component={Link} to="/login">
              login
            </Button>
          )}
          {user && (
            <Button color="inherit" onClick={handleLogout}>
              logout
            </Button>
          )}
        </Toolbar>
      </AppBar>

      {user && (
        <p>
          {user.name} logged in
        </p>
      )}

      <Notification notification={notification} />

      <Routes>
        <Route path="/blogs/:id" element={
          <BlogView
            blogs={blogs}
            user={user}
            onLike={addLike}
            onDelete={removeBlog}
          />
        } />
        <Route path="/create" element={
          user ? <BlogForm createBlog={addBlog} /> : <Navigate replace to="/login" />
        } />
        <Route path="/login" element={
          user ? <Navigate replace to="/" /> : <LoginForm onLogin={handleLogin} />
        } />
        <Route path="/" element={<BlogList blogs={blogs} />} />
      </Routes>
    </Container>
  )
}

export default App
