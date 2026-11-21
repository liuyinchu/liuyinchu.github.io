import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { expectNoHorizontalOverflow } from './test-helpers.js'

const projects = JSON.parse(readFileSync(new URL('../../src/data/featured-projects.json', import.meta.url), 'utf8'))
const examples = projects.length <= 6
  ? projects
  : [projects[0], projects[Math.floor(projects.length / 2)], projects.at(-1)]

const tailTag = '彗尾测绘'
const largeCatalogue = Array.from({ length: 50 }, (_, index) => {
  const number = index + 1
  return {
    id: 'proof-' + number,
    name: '样张 ' + String(number).padStart(2, '0'),
    description: '观察第 ' + number + ' 件印样的图文编排。',
    homepage: '/example-projects/' + number,
    repo: 'https://code.example.invalid/projects/' + number,
    ...(number % 3 === 0 ? {} : { category: '工程' }),
  }
})
const lastProof = largeCatalogue.at(-1)
lastProof.name = '天文观测档案 · ObservatoryArchiveWorkbench'
lastProof.category = '影像'
lastProof.tags = [tailTag]

function serveCatalogue(page, catalogue) {
  // The Vite development server serves imported JSON to the browser as an ES module.
  return page.route(url => url.pathname.endsWith('/src/data/featured-projects.json'), route =>
    route.fulfill({ contentType: 'application/javascript', body: 'export default ' + JSON.stringify(catalogue) }),
  )
}

function choiceFor(page, project) {
  return page.getByRole('button', { name: '选择 ' + project.name, exact: true })
}

async function expectProjectLinks(page, project) {
  await expect(page.locator('#proof-name')).toHaveText(project.name)
  await expect(page.getByRole('link', { name: '打开项目', exact: true })).toHaveAttribute('href', project.homepage)
  await expect(page.getByRole('link', { name: '代码仓库', exact: true })).toHaveAttribute('href', project.repo)
}

async function openPortalCatalogue(page) {
  await page.goto('/portal', { waitUntil: 'domcontentloaded' })
  await page.locator('.bottom-launcher [data-app-id="featured-projects"]').click()
  const app = page.locator('#portal-window-featured-projects')
  await expect(app).toBeVisible()
  return app
}

test('the aurora opens the rack, with reversible proofs, adjacent sheets and a workbench', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const section = page.locator('#projects')
  await expect(section.getByRole('link', { name: '查看代码与项目' })).toHaveAttribute('href', '/code')
  const constellation = section.getByRole('link', { name: '探索星座中的精选项目' })
  await expect(constellation).toHaveAttribute('href', '/featured-projects')
  await constellation.click()
  await expect(page).toHaveURL(url => url.pathname === '/featured-projects')
  await expect(page.getByRole('heading', { name: '夜班印刷所', level: 1 })).toBeVisible()
  await expectNoHorizontalOverflow(page)

  if (!projects.length) {
    await expect(page.getByText('目前没有上架的精选项目。')).toBeVisible()
    return
  }

  const rack = page.getByTestId('proof-rack')
  const flip = rack.getByRole('button', { name: /^翻/ })
  await expect(rack).toBeVisible()
  const faceArt = rack.locator('[data-rack-sheet][data-offset="0"] .front .proof-image')
  await expect(faceArt).toBeVisible()
  await expect(faceArt.locator('img, canvas')).toBeVisible()
  await expect(flip).toHaveAttribute('aria-pressed', 'false')
  await flip.click()
  await expect(flip).toHaveAttribute('aria-pressed', 'true')
  await flip.click()
  await expect(flip).toHaveAttribute('aria-pressed', 'false')

  if (projects.length > 1) {
    await rack.getByRole('button', { name: '查看《' + projects[1].name + '》的印样', exact: true }).click()
    await expectProjectLinks(page, projects[1])
    await page.getByRole('button', { name: '上一张样张' }).click()
    await expectProjectLinks(page, projects[0])
    await page.getByRole('button', { name: '上一张样张' }).click()
    await expectProjectLinks(page, projects.at(-1))
    await page.getByRole('button', { name: '下一张样张' }).click()
    await expectProjectLinks(page, projects[0])
  }

  await page.getByRole('button', { name: '切换到印刷台' }).click()
  await expect(page.locator('.scene-stage canvas').first()).toBeVisible()
  await expectNoHorizontalOverflow(page)
})

test('real workshop entries select their catalogue links and reopen from the project URL', async ({ page }) => {
  await page.goto('/featured-projects', { waitUntil: 'domcontentloaded' })
  if (!projects.length) {
    await expect(page.getByText('目前没有上架的精选项目。')).toBeVisible()
    return
  }

  const search = page.getByLabel('搜索精选项目', { exact: true })
  for (const project of examples) {
    await search.fill(project.name)
    const choice = choiceFor(page, project)
    await choice.click()
    await expect(choice).toHaveAttribute('aria-pressed', 'true')
    await expectProjectLinks(page, project)
    await expect(page).toHaveURL(url => url.searchParams.get('project') === project.id)
  }

  await page.reload({ waitUntil: 'domcontentloaded' })
  await expectProjectLinks(page, examples.at(-1))
})

test('the Portal cover and list views open the real projects and the workshop', async ({ page }) => {
  const app = await openPortalCatalogue(page)
  const rows = app.locator('.project-row')
  if (projects.length <= 6) await expect(rows).toHaveCount(projects.length)
  if (projects.length) {
    const coverView = app.getByRole('button', { name: '封面视图' })
    const listView = app.getByRole('button', { name: '列表视图' })
    await expect(coverView).toHaveAttribute('aria-pressed', 'true')
    await listView.click()
    await expect(listView).toHaveAttribute('aria-pressed', 'true')

    for (const project of examples) {
      await app.getByLabel('搜索精选项目', { exact: true }).fill(project.name)
      const link = rows.filter({ has: page.getByText(project.name, { exact: true }) })
      await expect(link).toHaveAttribute('href', project.homepage)
      if (!project.homepage.startsWith('/')) await expect(link).toHaveAttribute('target', '_blank')
    }
    await coverView.click()
    await expect(coverView).toHaveAttribute('aria-pressed', 'true')
  }

  await app.getByRole('link', { name: '进入印刷所' }).click()
  await expect(page.getByRole('heading', { name: '夜班印刷所', level: 1 })).toBeVisible()
  await expectNoHorizontalOverflow(page)
})

test('a fifty-project workshop mounts a bounded rack and finds the final coverless proof', async ({ page }) => {
  await serveCatalogue(page, largeCatalogue)
  await page.goto('/featured-projects', { waitUntil: 'domcontentloaded' })
  const sheets = page.getByTestId('proof-rack').locator('[data-rack-sheet]')
  await expectProjectLinks(page, largeCatalogue[0])
  await expect(sheets.nth(1)).toBeAttached()
  expect(await sheets.count()).toBeLessThanOrEqual(5)

  const choices = page.getByRole('button', { name: /^选择 / })
  const initialCount = await choices.count()
  expect(initialCount).toBeGreaterThan(0)
  expect(initialCount).toBeLessThan(largeCatalogue.length)
  await page.getByRole('button', { name: /^显示更多/ }).click()
  await expect.poll(() => choices.count()).toBeGreaterThan(initialCount)

  const category = page.getByLabel('按分类筛选', { exact: true })
  await category.selectOption({ label: '工程' })
  await page.getByLabel('搜索精选项目', { exact: true }).fill(tailTag)
  await expect(choices).toHaveCount(0)
  await category.selectOption({ label: lastProof.category })
  await expect(choices).toHaveCount(1)
  await choiceFor(page, lastProof).click()
  await expectProjectLinks(page, lastProof)
  await expect(page).toHaveURL(url => url.searchParams.get('project') === lastProof.id)
  await expectNoHorizontalOverflow(page)

  await page.reload({ waitUntil: 'domcontentloaded' })
  await expectProjectLinks(page, lastProof)
  await expect(page.getByTestId('proof-rack').locator('[data-project-id="' + lastProof.id + '"][data-rack-sheet]')).toHaveCount(1)
  expect(await sheets.count()).toBeLessThanOrEqual(5)
  await expectNoHorizontalOverflow(page)
})

test('the Portal searches beyond its first batch and restores a filtered catalogue', async ({ page }) => {
  await serveCatalogue(page, largeCatalogue)
  const app = await openPortalCatalogue(page)
  const rows = app.locator('.project-row')
  await expect(rows.first()).toBeVisible()
  expect(await rows.count()).toBeLessThan(largeCatalogue.length)
  await app.getByLabel('搜索精选项目', { exact: true }).fill(tailTag)
  await expect(rows).toHaveCount(1)
  await expect(rows).toHaveAttribute('href', lastProof.homepage)
  await expect(rows).toContainText(lastProof.name)
  await app.getByRole('button', { name: '列表视图' }).click()
  await expect(rows).toHaveCount(1)
  await expect(rows).toHaveAttribute('href', lastProof.homepage)

  await app.getByLabel('按分类筛选', { exact: true }).selectOption({ label: '工程' })
  await expect(rows).toHaveCount(0)
  await expect(app.getByText('没有匹配的作品', { exact: true })).toBeVisible()
  await app.getByRole('button', { name: '清除筛选' }).click()
  await expect(rows.first()).toBeVisible()
  await expectNoHorizontalOverflow(page)
})

test('an empty catalogue keeps the Portal workshop entrance and both empty states', async ({ page }) => {
  await serveCatalogue(page, [])
  const app = await openPortalCatalogue(page)
  await expect(app.getByRole('heading', { name: '收藏册尚未收录作品' })).toBeVisible()
  await expect(app.locator('.project-row')).toHaveCount(0)
  await app.getByRole('link', { name: '进入印刷所' }).click()
  await expect(page.getByRole('heading', { name: '夜班印刷所', level: 1 })).toBeVisible()
  await expect(page.getByText('目前没有上架的精选项目。')).toBeVisible()
  await expect(page.getByRole('link', { name: '打开项目', exact: true })).toHaveCount(0)
  await expectNoHorizontalOverflow(page)
})
