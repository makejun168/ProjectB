import { cpSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import assert from 'node:assert/strict'
import { build } from 'vite'

await build()
const entries = ['index.html', 'skills.html', 'bundle']
if (process.argv.includes('--sync')) {
  rmSync('bundle', { recursive: true, force: true })
  for (const file of entries) cpSync('dist/' + file, file, { recursive: true })
} else {
  const message = '发布文件与源码不一致，请执行 npm run pages 并提交构建结果。'
  const files = (dir) => readdirSync(dir).sort()
  assert.deepEqual(files('dist/bundle'), files('bundle'), message)
  for (const file of [...entries.slice(0, 2), ...files('bundle').map((file) => 'bundle/' + file)]) {
    assert(readFileSync('dist/' + file).equals(readFileSync(file)), file + ' ' + message)
  }
  await import('../tests/preflight.cjs')
}
