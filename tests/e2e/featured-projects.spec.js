import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { expectNoHorizontalOverflow } from './test-helpers.js'

const projects = JSON.parse(readFileSync(new URL('../../src/data/featured-projects.json', import.meta.url), 'utf8'))

test('the aurora opens the workshop and its proofs use the catalogue destinations', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const section = page.locator('#projects')
  await expect(section.getByRole('link', { name: '查看代码与项目' })).toHaveAttribute('href', '/code')
  await section.getByRole('link', { name: /精选项目/ }).click()
  await expect(page).toHaveURL(/\/featured-projects$/)
  await expect(page.getByRole('heading', { name: '夜班印刷所' })).toBeVisible()
  await expectNoHorizontalOverflow(page)

  if (!projects.length) {
    await expect(page.getByText('目前没有上架的精选项目。')).toBeVisible()
    return
  }
  await expect(page.locator('.scene-stage canvas').first()).toBeVisible()
  for (const project of projects) {
    const choice = page.getByRole('button', { name: '选择 ' + project.name, exact: true })
    await choice.click()
    await expect(choice).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#proof-name')).toHaveText(project.name)
    await expect(page.getByRole('link', { name: '打开项目' })).toHaveAttribute('href', project.homepage)
    await expect(page.getByRole('link', { name: '代码仓库' })).toHaveAttribute('href', project.repo)
  }
  if (projects.length > 1) {
    await page.getByRole('button', { name: '下一张样张' }).click()
    await expect(page.locator('#proof-name')).toHaveText(projects[0].name)
  }
})

test('the Portal window opens each project directly from the same catalogue', async ({ page }) => {
  await page.goto('/portal', { waitUntil: 'domcontentloaded' })
  await page.locator('.bottom-launcher [data-app-id="featured-projects"]').click()
  const app = page.locator('#portal-window-featured-projects')
  await expect(app).toBeVisible()
  await expect(app.locator('.project-row')).toHaveCount(projects.length)
  for (const project of projects) {
    const link = app.getByRole('link', { name: project.name, exact: false })
    await expect(link).toHaveAttribute('href', project.homepage)
    if (!project.homepage.startsWith('/')) await expect(link).toHaveAttribute('target', '_blank')
  }
  await app.getByRole('link', { name: '进入印刷所' }).click()
  await expect(page.getByRole('heading', { name: '夜班印刷所' })).toBeVisible()
  await expectNoHorizontalOverflow(page)
})
