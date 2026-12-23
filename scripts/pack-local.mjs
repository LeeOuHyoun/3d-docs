import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vitepress'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'build', 'local-site')
const NAME = '3d-docs-local'
const DIR = join(OUT, NAME)
const JAVADOC = join(ROOT, 'build', 'javadoc')
const DATE = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })
const crlf = (file) => readFileSync(join(ROOT, 'scripts', 'local-site', file), 'utf8').replace(/^\uFEFF/, '').replace(/\r?\n/g, '\r\n')

rmSync(OUT, { recursive: true, force: true })
const hasJavadoc = existsSync(join(JAVADOC, 'calls.json'))
if (hasJavadoc) process.env.DOCS_JAVADOC_URL = 'http://localhost:5173/javadoc/'
await build(join(ROOT, 'docs'), { outDir: join(DIR, 'www', '3d-docs') })
if (hasJavadoc) {
  cpSync(join(JAVADOC, 'html'), join(DIR, 'www', 'javadoc'), { recursive: true })
  cpSync(join(JAVADOC, 'sources'), join(DIR, 'javadoc-sources'), { recursive: true })
} else console.log('build/javadoc 이 없거나 만들다 멈춘 것이라 Javadoc 은 빼고 묶습니다. node scripts/javadoc.mjs 로 만든 뒤 다시 실행하면 같이 묶입니다.')
writeFileSync(join(DIR, 'start.bat'), crlf('start.bat'))
writeFileSync(join(DIR, 'server.ps1'), '\uFEFF' + crlf('server.ps1'))
const zip = join(OUT, `${NAME}-${DATE}.zip`)
execFileSync(join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-a', '-c', '-f', zip, '-C', OUT, NAME], { stdio: 'inherit' })
console.log(`묶음: ${zip}`)
