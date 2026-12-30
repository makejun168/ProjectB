const assert = require('node:assert/strict')
const fs = require('node:fs')
const { execFileSync } = require('node:child_process')

const { chromium } = require('playwright-core')

let home, skills
function checkSource() {
  execFileSync('git', ['diff', '--check', 'HEAD'], { stdio: 'inherit' })
  for (const dir of ['src', 'scripts', 'tests']) {
    for (const file of fs.readdirSync(dir, { recursive: true })) {
      if (/\.[cm]?js$/.test(file))
        execFileSync(process.execPath, ['--check', dir + '/' + file], { stdio: 'inherit' })
    }
  }
  execFileSync(process.execPath, ['--check', 'vite.config.js'], { stdio: 'inherit' })
}

const anchors = new Set(),
  targets = new Set()
async function checkLinks(page) {
  const { ids, links, images } = await page.evaluate(() => ({
    ids: [...document.querySelectorAll('[id]')].map((node) => node.id),
    links: [...document.links].map((a) => a.href),
    images: [...document.images].map((img) => img.src),
  }))
  assert.equal(ids.length, new Set(ids).size, '重复 ID ' + page.url())
  const isHome = page.url().startsWith(home)
  if (isHome) ids.forEach((id) => targets.add(home + '#' + id))
  else targets.add(skills + '#' + (await page.locator('[data-topic]').getAttribute('data-topic')))
  for (const url of [...links, ...images]) {
    const ref = new URL(url)
    if (ref.origin !== new URL(home).origin) continue
    assert(fs.existsSync('dist' + decodeURIComponent(ref.pathname)), url)
    if (ref.hash) anchors.add(url)
  }
}

async function checkHome(page) {
  await page.goto(home)
  await checkLinks(page)
  for (const link of await page.locator('.site-header nav a').all()) {
    await link.click()
    await page.waitForSelector(
      '.site-header a[aria-current][href="' + (await link.getAttribute('href')) + '"]',
    )
  }
  await page.click('footer a')
  assert.equal(await page.locator('.profile-details a').count(), 3)
  const slides = page.locator('.dots button')
  assert.equal(await slides.count(), 4)
  for (const dot of await slides.all()) {
    await dot.click()
    assert.equal(await dot.getAttribute('aria-current'), 'true')
    assert.equal(await page.locator('.backdrop:visible').count(), 1)
  }
  await page.click('.controls > button:last-child')
  assert.equal(await slides.first().getAttribute('aria-current'), 'true')
  await page.click('.controls > button:first-of-type')
  assert.equal(await slides.last().getAttribute('aria-current'), 'true')
  await slides.nth(1).click()
  for (const trigger of ['.play', '.watch']) {
    await page.click(trigger)
    await page.waitForSelector('dialog[open] iframe[src*="g33448b0w0c"]')
    await page.click('dialog button')
    await page.waitForSelector('dialog iframe[src]', { state: 'detached' })
  }
  const articles = new Set()
  for (const category of await page.locator('.categories button').all()) {
    await category.click()
    for (const step of [0, 1]) {
      const cards = await page.locator('.news-cards a:visible').all()
      assert.equal(cards.length, 2)
      assert(await page.locator('.pager button').nth(step).isDisabled())
      for (const card of cards) {
        assert.equal(await card.getAttribute('data-category'), await category.textContent())
        articles.add(await card.getAttribute('href'))
      }
      if (!step) await page.click('.pager button:last-child')
    }
  }
  assert.equal(articles.size, 12)
  await page.click('.pager button:first-child')
  assert(await page.locator('.pager button:first-child').isDisabled())
  const records = new Set()
  for (const menu of await page.locator('.ops-menu button').all()) {
    await menu.click()
    for (const row of await page.locator('.ops-records button').all()) {
      await row.click()
      records.add(await page.locator('.ops-detail').innerText())
    }
  }
  assert.equal(records.size, 10)
  assert.equal(await page.locator('.links a').count(), 4)
  assert.equal(await page.locator('.skills a').count(), 10)
  await page.click('.skills a[href$="#tables"]')
  console.log('通过：首页轮播、视频入口、12 条资讯、10 条后台记录和项目导航')
}

async function checkGrid(page) {
  const grid = page.locator('#player-grid')
  const search = page.locator('.roster-tools input[type=search]')
  const countIs = (expected) =>
    page.waitForFunction(
      (value) => document.querySelector('.roster-stats dd').textContent === value,
      expected,
    )
  const rows = grid.locator('.ag-row')
  await rows.first().waitFor()
  assert.equal(await rows.count(), 8)
  await countIs('64')
  await search.fill('云帆')
  await countIs('4')
  await page.click('.practice nav a[href="#vue"]')
  await page.waitForSelector('[data-topic=vue]')
  await page.goBack()
  await page.waitForSelector('.ag-row')
  assert.equal(await search.inputValue(), '云帆')
  await countIs('4')
  await page.selectOption('[aria-label="区服"]', '晨曦服')
  await page.selectOption('[aria-label="状态"]', '在线')
  await countIs('1')
  const filtered = page.waitForEvent('download')
  await page.click('.export')
  const filteredCsv = fs.readFileSync(await (await filtered).path(), 'utf8').trim()
  assert.equal(filteredCsv.split(/\r?\n/).length, 2)
  assert(filteredCsv.includes('云帆 / R10301'))
  await search.fill('missing')
  await countIs('0')
  assert(await page.locator('.export').isDisabled())
  await page.click('.roster-tools button[type=reset]')
  await countIs('64')
  await search.fill('r10301')
  await countIs('1')
  await search.clear()
  await grid.locator('.ag-header-cell[col-id="level"] .ag-header-cell-label').click()
  await page.waitForFunction(
    () => document.querySelector('.ag-row[row-index="0"] [col-id=level]')?.textContent === '11',
  )
  await grid
    .locator('.ag-header-cell[col-id="works"] .ag-header-cell-label')
    .click({ modifiers: ['Shift'] })
  assert.equal(await grid.locator('.ag-header-cell[aria-sort=ascending]').count(), 2)
  await grid.locator('.ag-header-cell[col-id="level"] .ag-header-cell-filter-button').click()
  await grid.locator('.ag-filter').waitFor()
  await page.keyboard.press('Escape')
  await page.click('.columns summary')
  await page.locator('.columns label').last().click()
  assert.equal(await grid.locator('.ag-header-cell[col-id="active"]').count(), 0)
  await page.click('.columns summary')
  await page.click('.roster-tools button[type=reset]')
  await page.waitForSelector('.ag-header-cell[col-id="active"]')
  await page.selectOption('.roster-pages select', '16')
  await page.waitForSelector('.ag-row[row-index="15"]')
  await grid.locator('.ag-row[row-index="0"] input[type=checkbox]').click()
  await page.click('.roster-pages [aria-label="下一页"]')
  await page.waitForSelector('.ag-row[row-index="16"]')
  await grid.locator('.ag-row[row-index="16"] input[type=checkbox]').click()
  await page.waitForSelector('.export:has-text("导出所选 (2)")')
  const download = page.waitForEvent('download')
  await page.click('.export')
  const csv = fs.readFileSync(await (await download).path(), 'utf8').trim()
  assert.equal(csv.split(/\r?\n/).length, 3)
  assert(csv.includes('R10301') && csv.includes('R10317'))
  await page.click('.roster-pages [aria-label="上一页"]')
  await page.click('.roster-tools button[type=reset]')
  await page.waitForSelector('.roster-pages output:has-text("已选 0 条")')
  console.log('通过：角色筛选、排序、列显隐、分页、跨页选择、CSV 内容和重置')
}

async function checkTopics(page) {
  for (const link of await page.locator('.practice nav a').all()) {
    await link.click()
    const hash = await link.getAttribute('href')
    await page.waitForSelector('[data-topic="' + hash.slice(1) + '"]:visible')
    await checkLinks(page)
    assert.equal(await page.locator('article:visible').count(), 1)
    assert.equal(await link.getAttribute('aria-current'), 'page')
  }
  await page.waitForSelector('.island-view.ready canvas')
  const island = page.locator('.island-view.ready')
  const bounds = await island.boundingBox()
  await page.mouse.move(bounds.x + 100, bounds.y + 130)
  await page.mouse.down()
  await page.mouse.move(bounds.x + 210, bounds.y + 160, { steps: 4 })
  await page.mouse.up()
  await page.mouse.wheel(0, -80)
  await island.press('ArrowLeft')
  await page.click('[data-action=night]')
  assert(await page.locator('.island-showcase.night').isVisible())
  await page.click('[data-action=spin]')
  await page.click('[data-action=reset]')
  assert.equal(await page.getAttribute('[data-action=spin]', 'aria-pressed'), 'false')
  await page.locator('.space').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  await page.waitForSelector('.space .plot canvas')
  await page.click('.rotate')
  await page.press('.space .plot', 'ArrowLeft')
  await page.click('.flatten')
  await page.click('.space .dash-heading button:last-child')
  assert(await page.locator('.rotate').isHidden())
  await page.click('.flatten')
  await page.click('.reset')
  const model = page.locator('.model')
  const style = await model.getAttribute('style')
  await page.press('.lab input', 'ArrowRight')
  assert.notEqual(await model.getAttribute('style'), style)
  await page.press('.viewport', 'ArrowLeft')
  assert.notEqual(await model.getAttribute('style'), style)
  await page.click('.lab button')
  assert.equal(await model.getAttribute('style'), style)
  await page.click('.practice a[href="#charts"]')
  await page.waitForSelector('[data-topic=charts] canvas')
  await page.click('[data-days="7"]')
  await page.press('[data-topic=charts] .plot', 'ArrowLeft')
  assert.match(await page.innerText('[data-topic=charts] output'), /6\/29/)
  await page.click('.legend button:first-child')
  await page.click('[data-topic=charts] .dash-tools .switches button:last-child')
  await page.click('[data-days="30"]')
  await page.click('[data-topic=charts] .plot')
  assert.doesNotMatch(await page.innerText('[data-topic=charts] output'), /地图/)
  console.log('通过：10 个技术主题、浮岛、ECharts、分时热力图和 CSS 3D 交互')
}

async function checkLayouts(page) {
  for (const width of [320, 390, 820, 1280]) {
    await page.setViewportSize({ width, height: 840 })
    await page.goto(home + '#skills', { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.skills a')
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.goto(skills + '#tables')
    await page.waitForSelector('.ag-row')
    for (const hash of await page
      .locator('.practice nav a')
      .evaluateAll((nodes) => nodes.map((a) => a.hash))) {
      await page.evaluate((value) => {
        location.hash = value
      }, hash)
      await page.waitForSelector('[data-topic="' + hash.slice(1) + '"]:visible')
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), width + hash)
    }
  }
  console.log('通过：320、390、820、1280 像素布局')
}

async function checkFallback(page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...options) {
      return type.includes('webgl') ? null : original.call(this, type, ...options)
    }
  })
  await page.goto(skills + '?fallback#scene')
  await page.waitForSelector('.island-showcase.static-preview')
  await page.locator('.space').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  await page.waitForSelector('.space canvas')
  assert(await page.locator('.rotate').isHidden())
  console.log('通过：无 WebGL 时的插画与热力图回退')
}

async function main() {
  checkSource()
  const { preview } = await import('vite')
  const server = await preview({ preview: { host: '127.0.0.1', port: 4182 } })
  const base = server.resolvedUrls.local[0]
  home = base + 'index.html'
  skills = base + 'skills.html'
  let browser
  try {
    browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    const errors = []
    page.setDefaultTimeout(15000)
    page.setDefaultNavigationTimeout(30000)
    page.on('pageerror', (error) => console.error(error.stack) || errors.push(error.message))
    page.on('response', (response) => {
      if (response.url().startsWith(base) && response.status() >= 400) errors.push(response.url())
    })
    page.on('requestfailed', (request) => {
      if (request.url().startsWith(base) && !request.failure().errorText.includes('ABORTED'))
        errors.push(request.url())
    })
    // Keep the test deterministic and avoid playing external media.
    await page.route('https://v.qq.com/**', (route) =>
      route.fulfill({ body: '<html></html>', contentType: 'text/html' }),
    )
    await checkHome(page)
    await checkGrid(page)
    await checkTopics(page)
    for (const url of anchors) assert(targets.has(url), url)
    await checkLayouts(page)
    await checkFallback(page)
    assert.deepEqual(errors, [])
  } finally {
    await browser?.close()
    server.httpServer.closeAllConnections()
    await server.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
