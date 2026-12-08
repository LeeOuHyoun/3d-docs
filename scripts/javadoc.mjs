import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DOCS, linkOf, slug, splitRow, walk } from './docs-utils.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'build', 'javadoc')
const NOTES = join(ROOT, 'javadoc-notes')
const NOTE_MARK = '<p><i>추정 설명</i>'
const DEPRECATED = 'class 파일에 Deprecated 표시가 있습니다.'
const LIB = process.argv[2] || join(ROOT, '..', 'ootbSource', 'enovia2025', '3dspace', 'WEB-INF', 'lib')
const OFFICIAL = process.argv[3] || join(ROOT, '..', 'ootbSource', 'javadoc23x', 'docs', 'api')
const JDK = join(process.env.JAVA_HOME || 'C:/Program Files/Eclipse Adoptium/jdk-21.0.5.11-hotspot', 'bin')
const SITE = 'http://localhost:5173/3d-docs'
const JARS = ['eMatrixServletRMI.jar=matrix/db/,matrix/util/', 'xerinfra.jar', 'framework.jar', 'common.jar', 'pnocommon.jar', 'engineering.jar']
const RECEIVERS = {
  obj: 'com.matrixone.apps.domain.DomainObject',
  part: 'com.matrixone.apps.domain.DomainObject',
  from: 'com.matrixone.apps.domain.DomainObject',
  target: 'com.matrixone.apps.domain.DomainObject',
  other: 'com.matrixone.apps.domain.DomainObject',
  bo: 'matrix.db.BusinessObject',
  relObj: 'matrix.db.Relationship',
  rel: 'com.matrixone.apps.domain.DomainRelationship',
  context: 'matrix.db.Context',
  ctx: 'matrix.db.Context',
  list: 'matrix.util.StringList',
  unique: 'matrix.util.StringList',
  mapList: 'com.matrixone.apps.domain.util.MapList',
  mql: 'matrix.db.MQLCommand',
}
const OVERRIDES = {
  'BusinessObject.getSelectBusinessObjectData(context, ids, selects)': 'getSelectBusinessObjectData(matrix.db.Context,java.lang.String[],matrix.util.StringList)',
  'eMatrixDateFormat.getFormattedInputDate(context, value, tz, locale)': 'getFormattedInputDate(matrix.db.Context,java.lang.String,double,java.util.Locale)',
  'MqlUtil.mqlCommand(context, cmd, list)': 'mqlCommand(matrix.db.Context,java.lang.String,java.util.List)',
}
const KINDS = { 형태: 4, '쓸 메서드': 3, 메서드: 2 }
const PARAM_GROUP = '(?:`[A-Za-z_$][\\w$]*`\\s*,\\s*)*`[A-Za-z_$][\\w$]*`'
const PARAM = new RegExp(`(${PARAM_GROUP})\\s*:\\s*((?:(?!${PARAM_GROUP}\\s*:).)*)`, 'g')
const SAME = /^(위|앞 형태)와 같음\.?$/
const SAME_CELL = /^(?:`void`\.\s*)?(?:위와 )?같음\.?(?:\s+(.*))?$/
const extend = (base, rest) => (rest ? [base.replace(/\.$/, ''), rest].filter(Boolean).join(rest.startsWith('(') ? ' ' : '. ') : base)
const BOOLEAN_NAME = /^(is|has|can|should|use|push|run|preserve|replace|substitute|force|recursive|unique|keep|skip|allow|ignore|get(?=[A-Z]))|(Flag|Also|Only)$/
const MATCH = {
  string: { string: 1 },
  bool: { bool: 1 },
  num: { num: 1 },
  array: { array: 1, list: 0.5 },
  context: { context: 1 },
  multi: { array: 1, list: 1 },
  single: { string: 0.5, object: 0 },
}
const KEYWORDS = new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null var record yield'.split(' '))
const PRIMITIVE_NAMES = { boolean: 'flag', char: 'ch', byte: 'number', short: 'number', int: 'number', long: 'number', float: 'number', double: 'number' }

const javaTool = (tool, args) => execFileSync(join(JDK, tool), args, { stdio: 'inherit', cwd: ROOT })

const erase = (type) => type.replace(/<.*>/, '').replace(/\.\.\.$/, '[]')
const simple = (type) => erase(type).replace(/\[\]/g, '').split('.').pop()
const keyOf = (name, params) => `${name}(${params.map(erase).join(',')})`

const splitArgs = (text) => {
  const args = []
  let depth = 0
  let quote = null
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quote) {
      if (ch === '\\') i++
      else if (ch === quote) quote = null
    } else if (ch === '"' || ch === "'") quote = ch
    else if ('([{<'.includes(ch)) depth++
    else if (')]}>'.includes(ch)) depth--
    else if (ch === ',' && depth === 0) {
      args.push(text.slice(start, i).trim())
      start = i + 1
    }
  }
  if (text.slice(start).trim()) args.push(text.slice(start).trim())
  return args
}

const parseCall = (code) => {
  const head = code.match(/^(new\s+)?([A-Za-z_$][\w$]*)(?:\.([A-Za-z_$][\w$]*))?\(/)
  if (!head || (!head[1] && !head[3])) return null
  let i = head[0].length
  for (let depth = 1, quote = null; i < code.length && depth; i++) {
    const ch = code[i]
    if (quote) {
      if (ch === '\\') i++
      else if (ch === quote) quote = null
    } else if (ch === '"' || ch === "'") quote = ch
    else if (ch === '(') depth++
    else if (ch === ')') depth--
  }
  const args = splitArgs(code.slice(head[0].length, i - 1))
  const rest = code.slice(i)
  if (!rest) return { receiver: head[2], method: head[3] || '<init>', args }
  const chained = head[1] && !head[3] && rest.match(/^\.([A-Za-z_$][\w$]*)\((.*)\)$/)
  return chained ? { receiver: head[2], method: chained[1], args: splitArgs(chained[2]), instance: true } : { chain: true }
}

const typeCategory = (type) => {
  const name = simple(type)
  if (/\[\]$|\.\.\.$/.test(type)) return 'array'
  if (name === 'String') return 'string'
  if (/^(boolean|Boolean)$/.test(name)) return 'bool'
  if (/^(byte|short|int|long|float|double|Short|Integer|Long|Float|Double)$/.test(name)) return 'num'
  if (name === 'Context') return 'context'
  if (/^(StringList|List|ArrayList|Collection|Set|HashSet|Vector|MapList|Iterable)$/.test(name)) return 'list'
  return 'object'
}

const argCategory = (arg, text) => {
  if (arg.startsWith('"')) return 'string'
  if (/^(true|false)$/.test(arg)) return 'bool'
  if (/^-?\d/.test(arg)) return 'num'
  if (arg.endsWith('...')) return 'array'
  if (/^(context|ctx)$/.test(arg)) return 'context'
  if (/`(true|false)`/.test(text) || BOOLEAN_NAME.test(arg)) return 'bool'
  if (/^[A-Za-z_$][\w$]{2,}$/.test(arg) && /(s|[lL]ist|[aA]rray)$/.test(arg) && !/(ss|us|is)$/.test(arg)) return 'multi'
  return 'single'
}

const argType = (arg) => {
  const cast = arg.match(/^\((\w+(?:\[\])?)\)/)
  const created = arg.match(/^new\s+([A-Za-z_$][\w$.]*)\s*(\[\])?/)
  const factory = arg.match(/^([A-Z][\w$]*)\.(create|valueOf|newInstance|of|getInstance)\(/)
  return cast ? cast[1] : created ? simple(created[1]) + (created[2] || '') : factory ? factory[1] : RECEIVERS[arg] && simple(RECEIVERS[arg])
}

const score = (form, m) => {
  const returnHint = (form.doc.returns.match(/^`([\w.<>[\], ]+)`/) || [])[1]
  let total = returnHint ? (simple(returnHint) === simple(m.returns) ? 1 : -1) : 0
  form.args.forEach((arg, i) => {
    const type = m.params[Math.min(i, m.params.length - 1)]
    const text = form.doc.params[arg] || ''
    const category = argCategory(arg, text)
    const varargs = type.endsWith('...') && i >= m.params.length - 1
    const element = varargs ? simple(type) : null
    const full = simple(type) + (/\[\]$|\.\.\.$/.test(type) ? '[]' : '')
    const hinted = argType(arg)
    if (hinted) total += hinted === full || hinted === element ? 2 : -1
    else if (text.includes('`' + full + '`') || (element && text.includes('`' + element + '`')) || arg === full) total += 2
    else total += MATCH[category][typeCategory(varargs && category !== 'multi' && category !== 'array' ? type.slice(0, -3) : type)] ?? -1
  })
  return total
}

const typeName = (type) => {
  const base = PRIMITIVE_NAMES[simple(type)] || simple(type)[0].toLowerCase() + simple(type).slice(1)
  const name = /\[\]$|\.\.\.$/.test(type) ? base + 's' : base
  return KEYWORDS.has(name) ? name + 'Value' : name
}

const paramNames = (types, docNames = []) => {
  const fallback = types.map(typeName)
  const names = types.map((t, i) => (/^[A-Za-z_$][\w$]*$/.test(docNames[i] || '') && !KEYWORDS.has(docNames[i]) ? docNames[i] : fallback[i]))
  return names.map((n, i) => (names.filter((m) => m === n).length > 1 ? n + (names.slice(0, i + 1).filter((m) => m === n).length) : n))
}

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const safe = (text) => text.replace(/@/g, '&#64;').replace(/\\/g, '&#92;').replace(/\*\//g, '*&#47;')

const html = (text, page) => {
  const codes = []
  const body = escapeHtml(
    text
      .replace(/<Badge[^>]*text="([^"]*)"[^>]*\/>/g, '[$1]')
      .replace(/`([^`]+)`/g, (_, code) => `\u0000${codes.push(code) - 1}\u0000`),
  )
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => `<a href="${encodeURI(url.startsWith('http') ? url : url.startsWith('#') ? SITE + page + url : SITE + url)}">${label}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${escapeHtml(codes[i])}</code>`)
  return safe(body)
}

const ENTITIES = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", nbsp: ' ' }
const BREAK_TAGS = new Set(['br', 'p', 'li', 'ul', 'ol', 'blockquote', 'div', 'table', 'tr', 'dl', 'dt', 'dd', 'hr', 'h1', 'h2', 'h3', 'h4'])
const DROP_TAGS = new Set(['b', 'i', 'u', 'a', 'em', 'strong', 'font', 'span', 'td', 'th', 'tbody', 'thead', 'sup', 'sub', 'small', 'big', 'center'])

const decode = (text) => text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (all, e) => (e[0] !== '#' ? ENTITIES[e.toLowerCase()] ?? all : String.fromCodePoint(/x/i.test(e[1]) ? parseInt(e.slice(2), 16) : Number(e.slice(1)))))

const officialHtml = (raw) => {
  let out = ''
  let pre = false
  let code = false
  for (const token of raw.split(/(<\/?[A-Za-z][^<>]*>)/)) {
    const tag = token.match(/^<(\/?)([A-Za-z]+)/)
    const name = tag && tag[2].toLowerCase()
    if (!tag) out += escapeHtml(pre ? decode(token) : decode(token).replace(/\s+/g, ' '))
    else if (name === 'pre' && !tag[1] !== pre) {
      out += (code ? '</code>' : '') + (pre ? '</pre>' : '<pre>')
      code = false
      pre = !pre
    } else if ((name === 'code' || name === 'tt') && !pre) {
      if (!tag[1] !== code) out += code ? '</code>' : '<code>'
      code = !tag[1]
    } else if (BREAK_TAGS.has(name)) out += pre ? '\n' : '\u0001'
    else if (!DROP_TAGS.has(name) && name !== 'pre' && name !== 'code' && name !== 'tt') out += escapeHtml(token)
  }
  out += (code ? '</code>' : '') + (pre ? '</pre>' : '')
  return safe(out.replace(/<code>\s*<\/code>/g, '').split('\u0001').map((s) => s.trim()).filter(Boolean).join('<br>'))
}

const loadApi = () => {
  javaTool('java', [
    ...['', '.signature', '.util'].flatMap((p) => ['--add-exports', `java.base/jdk.internal.org.objectweb.asm${p}=ALL-UNNAMED`]),
    join(ROOT, 'scripts', 'JavadocApiDump.java'),
    join(OUT, 'api.json'),
    LIB,
    ...JARS,
  ])
  const api = JSON.parse(readFileSync(join(OUT, 'api.json'), 'utf8'))
  const byInternal = new Map(api.classes.map((c) => [c.internal, c]))
  const bySimple = new Map()
  for (const c of api.classes) {
    const name = c.name.split('.').pop()
    bySimple.set(name, [...(bySimple.get(name) || []), c])
    for (const m of c.methods) m.key = keyOf(m.name, m.params)
  }
  return { ...api, byInternal, bySimple }
}

const readDocs = (api) => {
  const docs = new Map()
  const forms = []
  const files = walk(join(DOCS, 'jpo', 'api')).sort((a, b) => (a.endsWith('domain-object.md') ? -1 : b.endsWith('domain-object.md') ? 1 : a.localeCompare(b)))
  for (const file of files) {
    const page = linkOf(file)
    const lines = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n')
    const title = (lines.find((l) => l.startsWith('# ')) || '').replace(/^# /, '').replace(/<Badge[^>]*\/>/g, '').trim()
    let heading = ''
    let paragraphs = []
    let table = null
    let inCode = false
    const flushTable = () => {
      if (!table) return
      for (const entry of table.entries) entry.doc.notes = table.notes
      table = null
    }
    for (const [index, line] of lines.entries()) {
      if (line.startsWith('```')) {
        inCode = !inCode
        continue
      }
      if (inCode) continue
      const h = line.match(/^#{2,4} (.+)/)
      if (h) {
        flushTable()
        heading = h[1]
        paragraphs = []
        continue
      }
      if (line.startsWith('|')) {
        if (table && !(lines[index - 1] || '').startsWith('|')) flushTable()
        const cells = splitRow(line)
        if (!table && KINDS[cells[0]] && (cells[1] === '넘기는 값' || cells[1] === '하는 일' || cells[1] === '쓰지 않는 이유')) {
          table = { kind: cells[1] === '쓰지 않는 이유' ? 1 : KINDS[cells[0]], header: cells, rows: [], entries: [], notes: [] }
          continue
        }
        if (!table || /^-+$/.test(cells[0].replace(/[: ]/g, ''))) continue
        const prev = table.rows[table.rows.length - 1]
        const row = { params: { ...(prev ? prev.params : {}) }, base: prev ? prev.base : '' }
        row.returns = row.base
        const same = (cells[2] || '').match(SAME_CELL)
        if (same) row.returns = extend(row.base, same[1])
        else if (cells[2] || table.header[1] === '하는 일') row.base = row.returns = cells[2] || ''
        if (table.kind === 1 || table.header[1] === '하는 일') {
          const own = (cells[1] || '').match(SAME_CELL)
          row.what = own && prev ? extend(prev.what, own[1]) : cells[1]
          row.summary = table.kind === 1 ? `3d-docs 에서 쓰지 않는 메서드입니다. ${row.what}` : row.what
        } else {
          const text = cells[1] || ''
          for (const m of text.matchAll(PARAM)) {
            const value = m[2].trim().replace(/\.?\s*나머지는 위와 같음\.?$/, '')
            for (const name of m[1].match(/[A-Za-z_$][\w$]*/g)) row.params[name] = SAME.test(value) && prev ? prev.params[name] || value : value.replace(/\.$/, '')
          }
          const note = text.replace(PARAM, '').trim()
          if (note && note !== '없음' && !SAME.test(note)) row.note = note
        }
        table.rows.push(row)
        const intro = paragraphs.filter((p) => !p.includes('text="폐기"')).join(' ')
        const deprecated = paragraphs.find((p) => p.includes('text="폐기"'))
        for (const span of cells[0].matchAll(/`([^`]+)`/g)) {
          const call = parseCall(span[1])
          if (!call) continue
          const doc = {
            kind: table.kind,
            page,
            title,
            heading: heading.replace(/<Badge[^>]*\/>/g, '').trim(),
            url: encodeURI(`${SITE}${page}#${slug(heading)}`),
            summary: row.summary || intro,
            params: row.params,
            note: row.note,
            returns: row.returns,
            deprecated: deprecated && deprecated.replace(/<Badge[^>]*\/>\s*(붙은 형태\s+)?/g, '').trim(),
          }
          const form = { text: span[1], ...call, page, doc }
          forms.push(form)
          table.entries.push(form)
        }
        continue
      }
      if (table && line.startsWith('- ')) {
        table.notes.push(line.slice(2))
        continue
      }
      if (table && line.trim() && !line.startsWith('- ') && !line.startsWith('  ')) flushTable()
      if (!table && line.trim() && !line.startsWith(':::') && !line.startsWith('<')) paragraphs.push(line.trim())
      else if (!table && line.trim().startsWith('<Badge')) paragraphs.push(line.trim())
    }
    flushTable()
  }
  const result = { mapped: 0, outside: [], elided: [], chained: [], unmatched: [], ambiguous: [] }
  for (const form of forms) {
    if (form.chain) {
      result.chained.push(form)
      continue
    }
    if (form.args.some((a) => a === '...' || a === '…')) {
      result.elided.push(form)
      continue
    }
    const alias = RECEIVERS[form.receiver]
    const classes = api.bySimple.get(form.receiver) || (alias ? [api.classes.find((c) => c.name === alias)] : [])
    if (!classes.length) {
      result.outside.push(form)
      continue
    }
    const isNew = form.method === '<init>'
    const isStatic = !alias && !form.instance && !isNew
    const candidates = []
    for (const start of classes) {
      for (let c = start; c; c = api.byInternal.get(c.superInternal)) {
        for (const m of c.methods) {
          const varargs = m.params.length && m.params[m.params.length - 1].endsWith('...')
          const arity = m.params.length === form.args.length || (varargs && form.args.length >= m.params.length - 1)
          if (m.name === form.method && arity && !candidates.some((x) => x.m.key === m.key)) candidates.push({ c, m, own: c === start })
        }
        if (isNew) break
      }
    }
    let pick = OVERRIDES[form.text] ? candidates.filter((x) => x.m.key === OVERRIDES[form.text]) : candidates
    if (pick.length > 1) pick = pick.filter((x) => x.m.mods.includes('static') === isStatic).length ? pick.filter((x) => x.m.mods.includes('static') === isStatic) : pick
    if (pick.length > 1) {
      const scores = new Map(pick.map((x) => [x, score(form, x.m)]))
      const best = Math.max(...scores.values())
      pick = pick.filter((x) => scores.get(x) === best)
      if (pick.length > 1 && pick.some((x) => x.own)) pick = pick.filter((x) => x.own)
      const exact = pick.filter((x) => x.m.params.length === form.args.length && !String(x.m.params.at(-1)).endsWith('...'))
      if (pick.length > 1 && exact.length) pick = exact
    }
    if (!pick.length) result.unmatched.push(form)
    else if (pick.length > 1) result.ambiguous.push({ form, keys: pick.map((x) => x.c.name + '#' + x.m.key) })
    else {
      result.mapped++
      const id = pick[0].c.internal + '#' + pick[0].m.key
      const current = docs.get(id)
      if (!current || current.doc.kind < form.doc.kind) docs.set(id, { doc: form.doc, names: form.args })
    }
  }
  return { docs, forms, result }
}

const readNotes = (api) => {
  const methods = new Map()
  const classes = new Map()
  const unknown = []
  for (const file of existsSync(NOTES) ? readdirSync(NOTES).filter((f) => f.endsWith('.json')) : []) {
    const internal = file.slice(0, -5).replace(/\./g, '/')
    const c = api.byInternal.get(internal)
    if (!c) {
      unknown.push(file)
      continue
    }
    const note = JSON.parse(readFileSync(join(NOTES, file), 'utf8'))
    if (note.summary) classes.set(internal, note.summary)
    for (const [key, value] of Object.entries(note.methods || {})) {
      if (c.methods.some((m) => m.key === key)) methods.set(c.internal + '#' + key, value)
      else unknown.push(`${file}: ${key}`)
    }
  }
  return { methods, classes, unknown }
}

const readOfficial = (api) => {
  const official = { pages: 0, classes: new Map(), methods: new Map(), fields: new Map(), missing: [] }
  const sameType = (type) => erase(type.replace(/^javax\.(servlet|json)\./, 'jakarta.$1.')).replace(/\$/g, '.')
  const blocksOf = (body) => {
    const parts = body.split(/<dl>\s*<dt><b>([^<]*)<\/b><\/dt>/)
    const blocks = []
    for (let i = 1; i < parts.length; i += 2) blocks.push([parts[i].trim().toLowerCase().replace(/^@/, '').replace(/[:;]+$/, ''), parts[i + 1]])
    return { text: parts[0], blocks }
  }
  const joined = (blocks, label) => blocks.filter(([l]) => label.test(l)).map(([, b]) => officialHtml((b.match(/<dd>([\s\S]*)<\/dd>/) || [])[1] || '')).filter(Boolean).join('<br>')
  const extras = (blocks) => ({ since: joined(blocks, /^since$/), deprecated: joined(blocks, /^dep/) })
  const afterSignature = (body) => body.split('</pre>').slice(1).join('</pre>') || body
  for (const c of api.classes) {
    const dotted = c.internal.replace(/\$/g, '.')
    const file = join(OFFICIAL, dotted + '.html')
    if (!existsSync(file)) continue
    official.pages++
    const page = readFileSync(file, 'latin1')
    const head = blocksOf((page.split('>Class Description')[1] || '').split('</section>')[0])
    const about = head.text.match(/<\/dt>\s*<dd>([\s\S]*)<\/dd>/)
    const cls = { summary: about ? officialHtml(about[1]) : '', ...extras(head.blocks) }
    if (cls.summary || cls.since || (cls.deprecated && c.deprecated)) official.classes.set(c.internal, cls)
    const sections = new Map()
    for (const part of page.split('<a name="').slice(1)) {
      const anchorHead = part.match(/^([^"]+)"><\/a><h3>/)
      if (!anchorHead) continue
      const anchor = anchorHead[1].replace(/\s+/g, '')
      const open = anchor.indexOf('(')
      const name = open < 0 ? anchor : anchor.slice(0, open)
      const key = open < 0 ? anchor : keyOf(name === dotted.split(/[./]/).pop() ? '<init>' : name, splitArgs(anchor.slice(open + 1, -1)).map(sameType))
      if (!sections.has(key)) sections.set(key, part.slice(anchorHead[0].length).split(/<hr\/>|<\/section>/)[0])
    }
    for (const f of c.fields) {
      const body = sections.get(f.name)
      if (!body) continue
      const { text, blocks } = blocksOf(afterSignature(body))
      const doc = { summary: officialHtml(text), ...extras(blocks) }
      if (doc.summary || doc.since || (doc.deprecated && f.deprecated)) official.fields.set(c.internal + '#' + f.name, doc)
    }
    for (const m of c.methods) {
      const body = sections.get(keyOf(m.name, m.params.map(sameType)))
      if (!body) {
        official.missing.push(`${c.name}#${m.key}`)
        continue
      }
      const signature = decode(((body.match(/<pre>([\s\S]*?)<\/pre>/) || [])[1] || '').replace(/<[^>]*>/g, ''))
      const declared = splitArgs(signature.slice(signature.indexOf('(') + 1, signature.lastIndexOf(')'))).map((p) => p.split(/\s+/).pop())
      const { text, blocks } = blocksOf(afterSignature(body))
      const doc = { names: declared.length === m.params.length ? declared : [], summary: officialHtml(text), params: {}, throws: [], returns: joined(blocks, /^returns?$/), ...extras(blocks) }
      for (const [label, block] of blocks) {
        if (label === 'parameters') for (const p of block.matchAll(/<dt><code>([^<]*)<\/code><\/dt>\s*<dd>([\s\S]*?)<\/dd>/g)) doc.params[p[1].trim().replace(/[\s:,-]+$/, '')] = officialHtml(p[2])
        else if (label === 'throws') {
          for (const t of block.matchAll(/<dt><\/dt>\s*<dd>\s*(?:<a[^>]*>)?([\w$.]+)(?:<\/a>)?([\s\S]*?)<\/dd>/g)) {
            const type = t[1].split('.').pop()
            if (m.throws.some((x) => simple(x) === type) && officialHtml(t[2])) doc.throws.push([type, officialHtml(t[2])])
          }
        }
      }
      doc.text = Boolean(doc.summary || (doc.returns && m.returns !== 'void' && m.name !== '<init>') || doc.names.some((n) => doc.params[n]) || doc.throws.length || (doc.deprecated && m.deprecated))
      official.methods.set(c.internal + '#' + m.key, doc)
    }
  }
  return official
}

const extraTags = (o, deprecatedFlag) => [
  ...(deprecatedFlag ? `@deprecated ${(o && o.deprecated) || DEPRECATED}`.split('\n') : []),
  ...(o && o.since ? [`@since ${o.since.replace(/\n/g, ' ')}`] : []),
]

const comment = (indent, lines) => (lines.length ? `${indent}/**\n${lines.map((l) => `${indent} * ${l}`.trimEnd()).join('\n')}\n${indent} */\n` : '')

const memberDoc = (entry, official, note, names, m, deprecatedFlag) => {
  const lines = []
  const tags = []
  if (entry) {
    const { doc } = entry
    if (doc.summary) lines.push(html(doc.summary, doc.page))
    if (doc.note) lines.push(`<p>넘기는 값: ${html(doc.note, doc.page)}`)
    if (m.returns === 'void' && /^(?:`void`|없음)\.\s*\S/.test(doc.returns || '')) lines.push(`<p>${html(doc.returns.replace(/^(?:`void`|없음)\.\s*/, ''), doc.page)}`)
    if (doc.notes && doc.notes.length) lines.push('<ul>', ...doc.notes.map((n) => `<li>${html(n, doc.page)}</li>`), '</ul>')
    lines.push(`<p>3d-docs: <a href="${doc.url}">${escapeHtml(doc.title)} › ${html(doc.heading, doc.page)}</a>`)
    m.params.forEach((_, i) => {
      const text = doc.params[entry.names[i]]
      if (text) tags.push(`@param ${names[i]} ${html(text, doc.page)}`)
    })
    if (doc.returns && m.returns !== 'void' && m.name !== '<init>') tags.push(`@return ${html(doc.returns, doc.page)}`)
    if (doc.deprecated && deprecatedFlag) tags.push(`@deprecated ${html(doc.deprecated, doc.page)}`)
  } else {
    const o = official && official.text ? official : null
    if (o && o.summary) lines.push(...o.summary.split('\n'))
    if (note) lines.push(`${lines.length ? '<p>' : ''}${html(note.summary, '')}`, NOTE_MARK)
    m.params.forEach((_, i) => {
      const noteText = note && (note.params || {})[(note.names || [])[i]]
      const text = (o && o.params[o.names[i]]) || (noteText && html(noteText, ''))
      if (text) tags.push(...`@param ${names[i]} ${text}`.split('\n'))
    })
    const returns = (o && o.returns) || (note && note.returns && html(note.returns, ''))
    if (returns && m.returns !== 'void' && m.name !== '<init>') tags.push(...`@return ${returns}`.split('\n'))
    if (o) {
      for (const type of new Set(m.throws)) {
        const text = o.throws.find(([name]) => name === simple(type))?.[1]
        if (text) tags.push(...`@throws ${type} ${text}`.split('\n'))
      }
      tags.push(...extraTags(o, deprecatedFlag))
    }
  }
  if (deprecatedFlag && !tags.some((t) => t.startsWith('@deprecated'))) tags.push(`@deprecated ${DEPRECATED}`)
  return [...lines, ...(lines.length && tags.length ? [''] : []), ...tags]
}

const defaultValue = (type) => (type === 'boolean' ? 'java.lang.Boolean.parseBoolean("false")' : PRIMITIVE_NAMES[type] ? `(${type}) java.lang.Integer.parseInt("0")` : 'null')

const renderClass = (api, docs, notes, official, pages, c, indent) => {
  const inner = indent + '    '
  const name = c.simpleName || c.name.split('.').pop()
  const isInterface = c.kind === 'interface' || c.kind === 'annotation'
  const mods = [c.access & 0x1 ? 'public' : 'protected']
  if (c.kind === 'class' && c.access & 0x400) mods.push('abstract')
  if (c.kind === 'class' && c.outerInternal && c.static) mods.push('static')
  if (c.kind === 'class' && c.access & 0x10) mods.push('final')
  const keyword = { class: 'class', interface: 'interface', enum: 'enum', annotation: '@interface', record: 'record' }[c.kind]
  let header = c.header.replace(/ extends java\.lang\.Enum<[^>]+>/, '').replace(/ extends java\.lang\.annotation\.Annotation$/, '').replace(/ extends java\.lang\.Record/, '')
  const components = c.components || []
  if (c.kind === 'record') {
    let end = 0
    for (let i = 0, depth = 0; header.startsWith('<') && i < header.length && !end; i++) {
      depth += header[i] === '<' ? 1 : header[i] === '>' ? -1 : 0
      if (depth === 0) end = i + 1
    }
    header = header.slice(0, end) + `(${components.map((r) => `${r.type} ${r.name}`).join(', ')})` + header.slice(end)
  }
  const isRecordMember = (m) =>
    (m.name === '<init>' && m.params.map(erase).join() === components.map((r) => erase(r.type)).join()) ||
    (!m.params.length && components.some((r) => r.name === m.name)) ||
    (!m.params.length && (m.name === 'toString' || m.name === 'hashCode')) ||
    (m.name === 'equals' && m.params.length === 1)
  const origin = `원본: <code>${c.jar}</code>`
  const classOfficial = official.classes.get(c.internal)
  const classNote = notes.classes.get(c.internal)
  const classLines = classOfficial ? classOfficial.summary.split('\n').filter(Boolean) : []
  if (classNote) classLines.push(`${classLines.length ? '<p>' : ''}${html(classNote, '')}`, NOTE_MARK)
  classLines.push(classLines.length ? `<p>${origin}` : origin)
  const docPages = pages.get(c.internal)
  if (docPages) classLines.push(`<p>3d-docs: ${[...docPages].map(([url, title]) => `<a href="${url}">${escapeHtml(title)}</a>`).join(', ')}`)
  const classTags = extraTags(classOfficial, c.deprecated)
  if (classTags.length) classLines.push('', ...classTags)
  let out = comment(indent, classLines) + (c.deprecated ? `${indent}@Deprecated\n` : '') + (c.annotations || []).map((a) => `${indent}${a}\n`).join('') + `${indent}${mods.join(' ')} ${keyword} ${name}${header} {\n`
  const constants = c.fields.filter((f) => f.enumConstant)
  if (c.kind === 'enum') out += `${inner}${constants.map((f) => f.name).join(', ')};\n`
  for (const f of c.fields.filter((x) => !x.enumConstant)) {
    const fieldOfficial = official.fields.get(c.internal + '#' + f.name)
    const lines = fieldOfficial ? fieldOfficial.summary.split('\n').filter(Boolean) : []
    if (f.init) lines.push(`${lines.length ? '<p>' : ''}클래스를 처음 쓸 때 정해지는 값입니다: ${html('`' + f.init + '`', '')}`)
    const fieldTags = extraTags(fieldOfficial, f.deprecated)
    if (fieldTags.length) lines.push(...(lines.length ? [''] : []), ...fieldTags)
    const value = f.value !== undefined ? ` = ${f.value}` : isInterface ? ` = ${defaultValue(f.type)}` : ''
    out += '\n' + comment(inner, lines) + (f.deprecated ? `${inner}@Deprecated\n` : '') + `${inner}${f.mods.join(' ')} ${f.type} ${f.name}${value};\n`
  }
  if (c.kind === 'class' && !c.methods.some((m) => m.name === '<init>')) out += `\n${inner}private ${name}() {}\n`
  for (const m of c.methods.filter((x) => c.kind !== 'record' || !isRecordMember(x))) {
    const entry = docs.get(c.internal + '#' + m.key)
    const fromOfficial = entry ? null : official.methods.get(c.internal + '#' + m.key)
    const note = entry ? null : notes.methods.get(c.internal + '#' + m.key)
    const names = paramNames(m.params, entry ? entry.names : fromOfficial && fromOfficial.names.length ? fromOfficial.names : note && note.names)
    const params = m.params.map((t, i) => `${t} ${names[i]}`).join(', ')
    const throwsText = m.throws.length ? ` throws ${m.throws.join(', ')}` : ''
    const typeParams = m.typeParams ? m.typeParams + ' ' : ''
    const signature = m.name === '<init>' ? `${m.mods.join(' ')} ${typeParams}${name}(${params})` : `${m.mods.join(' ')} ${typeParams}${m.returns} ${m.name}(${params})`
    const isAbstract = m.mods.includes('abstract') || (isInterface && !m.mods.includes('default') && !m.mods.includes('static'))
    const body = isAbstract ? (m.defaultValue ? ` default ${m.defaultValue};` : ';') : m.name === '<init>' ? ' {}' : ' { throw new java.lang.UnsupportedOperationException(); }'
    out += '\n' + comment(inner, memberDoc(entry, fromOfficial, note, names, m, m.deprecated)) + (m.deprecated ? `${inner}@Deprecated\n` : '') + `${inner}${signature}${throwsText}${body}\n`
  }
  for (const n of api.classes.filter((x) => x.outerInternal === c.internal)) out += '\n' + renderClass(api, docs, notes, official, pages, n, inner)
  return out + `${indent}}\n`
}

const writeStubs = (api, docs, notes, official) => {
  const src = join(OUT, 'src')
  const deps = join(OUT, 'deps')
  rmSync(src, { recursive: true, force: true })
  rmSync(deps, { recursive: true, force: true })
  const pages = new Map()
  for (const [id, { doc }] of docs) {
    const internal = id.split('#')[0]
    pages.set(internal, (pages.get(internal) || new Map()).set(SITE + doc.page, doc.title))
  }
  const files = new Map()
  for (const c of api.classes.filter((x) => !x.outerInternal)) {
    const rel = c.internal + '.java'
    mkdirSync(dirname(join(src, rel)), { recursive: true })
    writeFileSync(join(src, rel), `package ${c.pkg};\n\n` + renderClass(api, docs, notes, official, pages, c, ''))
    files.set(c.jar, [...(files.get(c.jar) || []), rel])
  }
  for (const pkg of new Set(api.classes.map((c) => c.pkg))) {
    const jars = [...new Set(api.classes.filter((c) => c.pkg === pkg).map((c) => c.jar))]
    writeFileSync(join(src, ...pkg.split('.'), 'package-info.java'), comment('', [`원본: ${jars.map((j) => `<code>${j}</code>`).join(', ')}`]) + `package ${pkg};\n`)
  }
  for (const m of api.missing) {
    const parts = m.name.split('.')
    const file = join(deps, ...parts) + '.java'
    mkdirSync(dirname(file), { recursive: true })
    const body = m.kind === 'interface' ? `interface ${parts.at(-1)}` : m.kind === 'exception' ? `class ${parts.at(-1)} extends java.lang.Exception` : `class ${parts.at(-1)}`
    writeFileSync(file, `package ${parts.slice(0, -1).join('.')};\n\npublic ${body} {\n}\n`)
  }
  return { src, deps, files }
}

const detailMismatches = (api, dir) =>
  api.classes.filter((c) => {
    const page = readFileSync(join(dir, ...c.pkg.split('.'), c.name.slice(c.pkg.length + 1) + '.html'), 'utf8')
    return (page.match(/<section class="detail"/g) || []).length !== c.fields.length + c.methods.length + (c.kind === 'enum' ? 2 : 0)
  })

mkdirSync(OUT, { recursive: true })
const api = loadApi()
const { docs, forms, result } = readDocs(api)
const notes = readNotes(api)
const official = readOfficial(api)
const { src, deps, files } = writeStubs(api, docs, notes, official)
const html_ = join(OUT, 'html')
rmSync(html_, { recursive: true, force: true })
const overview = join(OUT, 'overview.html')
writeFileSync(overview, '<html><body>영어 설명은 Dassault 의 R2023x 공식 Javadoc 에서 가져왔습니다. 2025 와 시그니처가 같은 항목에만 붙였지만 동작은 다를 수 있습니다. 한국어 설명은 3d-docs 문서와 추정 설명입니다.</body></html>\n')
javaTool('javadoc', [
  '-quiet',
  '-Xdoclint:all,-missing',
  '-notimestamp',
  '-encoding', 'UTF-8',
  '-docencoding', 'UTF-8',
  '-charset', 'UTF-8',
  '-windowtitle', 'ENOVIA 2025 서버 API',
  '-doctitle', 'ENOVIA 2025 서버 API',
  '-overview', overview,
  '-sourcepath', `${src};${deps}`,
  '-cp', `${LIB}/*`,
  '-d', html_,
  ...new Set(api.classes.map((c) => c.pkg)),
])
const sources = join(OUT, 'sources')
rmSync(sources, { recursive: true, force: true })
mkdirSync(sources, { recursive: true })
for (const [jar, rels] of files) {
  const argfile = join(sources, jar + '.args')
  writeFileSync(argfile, rels.map((r) => `-C "${src.replace(/\\/g, '/')}" "${r}"`).join('\n'))
  javaTool('jar', ['--create', '--file', join(sources, jar.replace(/\.jar$/, '-sources.jar')), `@${argfile}`])
  rmSync(argfile)
}
execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(ROOT, 'scripts', 'javadoc-pack.ps1'), OUT], { stdio: 'inherit' })
const mismatches = detailMismatches(api, html_)
const list = (items) => items.map((f) => `- \`${f.form ? f.form.text : f.text}\` (${(f.form || f).page})${f.keys ? ': ' + f.keys.join(' / ') : ''}`).join('\n')
const hasOfficial = (id) => Boolean(official.methods.get(id)?.text)
const officialIds = [...official.methods.keys()].filter(hasOfficial)
const report = `# Javadoc 생성 결과

- 클래스 ${api.classes.length}, 메서드·생성자 ${api.classes.reduce((n, c) => n + c.methods.length, 0)}, 필드 ${api.classes.reduce((n, c) => n + c.fields.length, 0)}
- HTML 상세 항목 수가 class 파일 멤버 수와 다른 클래스 ${mismatches.length}${mismatches.length ? ': ' + mismatches.map((c) => c.name).join(', ') : ''}
- 문서 형태 ${forms.length}: 연결 ${result.mapped}, 범위 밖 ${result.outside.length}, 인자 생략 ${result.elided.length}, 연쇄 호출 ${result.chained.length}, 못 찾음 ${result.unmatched.length}, 애매함 ${result.ambiguous.length}
- 설명이 붙은 메서드 ${docs.size}
- 추정 설명: 클래스 ${notes.classes.size}, 메서드 ${[...notes.methods.keys()].filter((id) => !docs.has(id)).length} (문서 설명이 있어 안 쓴 것 ${[...notes.methods.keys()].filter((id) => docs.has(id)).length}, 공식 설명과 함께 붙은 것 ${[...notes.methods.keys()].filter((id) => !docs.has(id) && hasOfficial(id)).length}), 못 찾은 키 ${notes.unknown.length}
- R2023x 공식 설명: 페이지 있는 클래스 ${official.pages}, 클래스 설명 ${official.classes.size}, 메서드 ${officialIds.filter((id) => !docs.has(id)).length} (문서 설명이 있어 안 쓴 것 ${officialIds.filter((id) => docs.has(id)).length}, 시그니처만 맞고 설명 없음 ${official.methods.size - officialIds.length}), 필드 ${official.fields.size}, 2023x 페이지에 없는 메서드 ${official.missing.length}
- 없는 형 대역 ${api.missing.length}

## 추정 설명 못 찾음

${notes.unknown.map((k) => `- ${k}`).join('\n')}

## 못 찾음

${list(result.unmatched)}

## 애매함

${list(result.ambiguous)}

## 범위 밖

${list(result.outside)}

## 2023x 페이지에 없는 메서드

${official.missing.map((k) => `- ${k}`).join('\n')}
`
writeFileSync(join(OUT, 'report.md'), report)
writeFileSync(join(OUT, 'described.json'), JSON.stringify([...docs.keys()], null, 1))
console.log(report.split('\n## ')[0])
