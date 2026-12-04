const dummy = () => 1

const totalLikes = (blogs) =>
  blogs.reduce((sum, blog) => sum + blog.likes, 0)

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const favorite = blogs.reduce((favorite, blog) =>
    blog.likes > favorite.likes ? blog : favorite
  )

  return {
    title: favorite.title,
    author: favorite.author,
    likes: favorite.likes,
  }
}

const countBy = (blogs, key) =>
  blogs.reduce((counts, blog) => {
    const value = blog[key]
    counts[value] = (counts[value] ?? 0) + 1
    return counts
  }, {})

const maxEntry = (entries) =>
  entries.reduce((best, current) => (current[1] > best[1] ? current : best))

const mostBlogs = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const [author, blogCount] = maxEntry(Object.entries(countBy(blogs, 'author')))

  return { author, blogs: blogCount }
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const likesByAuthor = blogs.reduce((likes, blog) => {
    likes[blog.author] = (likes[blog.author] ?? 0) + blog.likes
    return likes
  }, {})

  const [author, likes] = maxEntry(Object.entries(likesByAuthor))

  return { author, likes }
}

module.exports = { dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes }
