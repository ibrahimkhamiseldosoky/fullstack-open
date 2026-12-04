import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

test('<BlogForm /> calls the handler with the details of the new blog', async () => {
  const createBlog = vi.fn()
  const user = userEvent.setup()

  render(<BlogForm createBlog={createBlog} />)

  await user.type(screen.getByLabelText('title'), 'testing a blog form')
  await user.type(screen.getByLabelText('author'), 'Matti Luukkainen')
  await user.type(screen.getByLabelText('url'), 'https://example.com/form-test')

  await user.click(screen.getByRole('button', { name: 'create' }))

  expect(createBlog.mock.calls).toHaveLength(1)
  expect(createBlog.mock.calls[0][0]).toEqual({
    title: 'testing a blog form',
    author: 'Matti Luukkainen',
    url: 'https://example.com/form-test',
  })
})
