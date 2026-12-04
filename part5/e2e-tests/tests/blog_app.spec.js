const { test, expect, beforeEach, describe } = require('@playwright/test')
const { resetDatabase, loginWith, createBlog } = require('./helper')

const blog = {
  title: 'a blog created by playwright',
  author: 'Matti Luukkainen',
  url: 'https://playwright.dev',
}

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await resetDatabase(request)
    await request.post('/api/users', {
      data: {
        username: 'mluukkai',
        name: 'Matti Luukkainen',
        password: 'salainen',
      },
    })
    await page.goto('/')
  })

  test('the login form can be opened and is shown', async ({ page }) => {
    await page.getByRole('link', { name: 'login' }).click()

    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with the correct credentials', async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')

      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'mluukkai', 'wrong')

      await expect(page.getByText('wrong username or password')).toBeVisible()
      await expect(page.getByText('logged in')).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, blog)

      await expect(page.getByRole('cell', { name: blog.title })).toBeVisible()
      await expect(page.getByText(`${blog.title} by ${blog.author} added`)).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await createBlog(page, blog)
      await page.getByRole('link', { name: 'view' }).click()

      await expect(page.getByText('likes 0')).toBeVisible()
      await page.getByRole('button', { name: 'like' }).click()

      await expect(page.getByText('likes 1')).toBeVisible()

      await page.getByRole('link', { name: 'blogs' }).click()
      await expect(page.getByRole('cell', { name: '1' })).toBeVisible()
    })

    test('the creator can delete the blog', async ({ page }) => {
      await createBlog(page, blog)
      await page.getByRole('link', { name: 'view' }).click()

      page.on('dialog', (dialog) => dialog.accept())
      await page.getByRole('button', { name: 'delete' }).click()

      await expect(page.getByRole('cell', { name: blog.title })).not.toBeVisible()
    })

    test('another user sees the like button but not the delete button', async ({ page, request }) => {
      await createBlog(page, blog)

      await page.getByRole('button', { name: 'logout' }).click()
      await request.post('/api/users', {
        data: { username: 'hellas', name: 'Arto Hellas', password: 'salainen' },
      })
      await loginWith(page, 'hellas', 'salainen')

      await page.getByRole('link', { name: 'view' }).click()

      await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'delete' })).not.toBeVisible()
    })
  })
})
