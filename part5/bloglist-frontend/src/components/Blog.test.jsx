import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

const blog = {
  id: '5a43fde2cbd20b12a2c34e91',
  title: 'Component testing is done with react-testing-library',
  author: 'Matti Luukkainen',
  url: 'https://testing-library.com',
  likes: 5,
  user: {
    id: '5a43e6b6c37f3d065eaaa581',
    username: 'mluukkai',
    name: 'Matti Luukkainen',
  },
}

const creator = { username: 'mluukkai', name: 'Matti Luukkainen', token: 'secret' }
const otherUser = { username: 'hellas', name: 'Arto Hellas', token: 'secret' }

const renderBlog = (user, onLike = vi.fn(), onDelete = vi.fn()) =>
  render(<Blog blog={blog} user={user} onLike={onLike} onDelete={onDelete} />)

describe('<Blog />', () => {
  test('renders the blog information and likes for an unauthenticated user, without buttons', () => {
    renderBlog(null)

    expect(screen.getByText(/Component testing is done with react-testing-library/)).toBeDefined()
    expect(screen.getByText(blog.url)).toBeDefined()
    expect(screen.getByText(/likes 5/)).toBeDefined()
    expect(screen.queryByRole('button', { name: 'like' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'delete' })).toBeNull()
  })

  test('shows only the like button to a logged in user that is not the creator', () => {
    renderBlog(otherUser)

    expect(screen.getByRole('button', { name: 'like' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'delete' })).toBeNull()
  })

  test('shows the delete button to the creator of the blog', () => {
    renderBlog(creator)

    expect(screen.getByRole('button', { name: 'like' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'delete' })).toBeDefined()
  })

  test('clicking the like button twice calls the event handler twice', async () => {
    const onLike = vi.fn()
    const user = userEvent.setup()

    renderBlog(creator, onLike)

    const likeButton = screen.getByRole('button', { name: 'like' })
    await user.click(likeButton)
    await user.click(likeButton)

    expect(onLike.mock.calls).toHaveLength(2)
  })
})
