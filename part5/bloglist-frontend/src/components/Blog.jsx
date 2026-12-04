import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'

const Blog = ({ blog, user, onLike, onDelete }) => {
  if (!blog) {
    return null
  }

  const creator = blog.user
  const isCreator = Boolean(user && creator && creator.username === user.username)

  return (
    <Paper style={{ padding: 16, marginTop: 16 }}>
      <h2>
        {blog.title} {blog.author}
      </h2>
      <Stack spacing={1}>
        <div>
          <a href={blog.url} target="_blank" rel="noreferrer">
            {blog.url}
          </a>
        </div>
        <div>
          likes {blog.likes}
          {user && (
            <Button onClick={() => onLike(blog)} style={{ marginLeft: 8 }}>
              like
            </Button>
          )}
        </div>
        <div>{creator ? `added by ${creator.name}` : null}</div>
        {isCreator && (
          <div>
            <Button color="error" onClick={() => onDelete(blog)}>
              delete
            </Button>
          </div>
        )}
      </Stack>
    </Paper>
  )
}

export default Blog
