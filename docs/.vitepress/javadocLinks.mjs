import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { indexApi, keyOf, parseCall, resolveCall, resolveName } from '../../scripts/javadoc-resolve.mjs'

const JAVADOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'build', 'javadoc')
const PAGES = /^(schema|data-model|ui-components|jpo|trigger|properties|server-java|ootb-map|deploy|guide)\//
const UNUSED = '3d-docs 에서 쓰지 않는 메서드입니다.'
const ENTITIES = { lt: '<', gt: '>', quot: '"', nbsp: ' ', amp: '&' }

const textOf = (html = '') => html.replace(/<[^>]*>/g, '').replace(/&(?:#(\d+)|(\w+));/g, (all, code, name) => (code ? String.fromCodePoint(Number(code)) : ENTITIES[name] || all)).replace(/\s+/g, ' ').trim()
const escapeAttr = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const idKey = (id) => id.replace(/\.\.\./g, '[]').replace(/\$/g, '.')
const shortTypes = (text) => text.replace(/\b(?:[a-z_]\w*\.)+(?=[A-Z])/g, '')
const topicOf = (html = '') => textOf((html.match(/3d-docs: <a [^>]*>[^<]*› ([^<]*[가-힣][^<]*)<\/a>/) || [])[1])

const firstSentence = (html = '') => {
  const text = textOf(html.split(/<(?:br|p|ul|ol|dl|pre|table|h\d)\b/)[0]).replace(UNUSED, '').replace(/\s*Example:.*$/, '').trim()
  const sentence = text.replace(/^(.{12,}?\S(?<!\b(?:i\.e|e\.g|ex)|\.\.)[.!?])\s.*$/, '$1')
  return /\p{L}{2}/u.test(sentence) ? sentence : ''
}

const readPage = (file) => {
  const [head, ...sections] = readFileSync(join(JAVADOC, 'html', file), 'utf8').split('<section class="detail" id="')
  const methods = new Map()
  for (const section of sections) {
    const id = textOf(section.slice(0, section.indexOf('"')))
    if (!id.includes('(')) continue
    const [, signature] = section.match(/<div class="member-signature">([\s\S]*?)<\/div>/)
    const mods = textOf((signature.match(/<span class="modifiers">([\s\S]*?)<\/span>/) || [])[1]).split(' ')
    const [name, params] = id.slice(0, -1).split('(')
    const deprecation = (section.match(/<div class="deprecation-comment">([\s\S]*?)<\/div>/) || [])[1]
    const block = (section.match(/<div class="block">([\s\S]*?)<\/div>/) || [])[1]
    const unused = section.includes(UNUSED)
    const summary = firstSentence(block || deprecation) || topicOf(block)
    methods.set(idKey(id), {
      id,
      name,
      mods,
      params: params ? params.split(',') : [],
      deprecated: section.includes('<span class="deprecated-label">'),
      unused,
      signature: shortTypes(textOf((mods.includes('static') ? 'static ' : '') + signature.replace(/<span class="(?:modifiers|annotations)">[\s\S]*?<\/span>/g, '').replace(/\s+throws <span class="exceptions">[\s\S]*$/, ''))),
      summary: unused && summary ? `쓰지 않는 이유: ${summary}` : summary,
    })
  }
  const parent = (head.match(/<span class="extends-implements">extends <a href="(\w+_mxJPO)\.html"/) || [])[1]
  return { methods, parent, summary: firstSentence((head.split('<section class="summary"')[0].match(/<div class="block">([\s\S]*?)<\/div>/) || [])[1]) }
}

const createResolver = () => {
  const api = indexApi(JSON.parse(readFileSync(join(JAVADOC, 'api.json'), 'utf8')))
  const calls = JSON.parse(readFileSync(join(JAVADOC, 'calls.json'), 'utf8'))
  const told = Object.entries(calls).map(([text, id]) => ({ ...parseCall(text), id }))
  const order = new Map([...new Set(Object.values(calls))].map((id, i) => [id, i]))
  const files = new Set(readdirSync(join(JAVADOC, 'html'), { recursive: true }).map((file) => file.split(sep).join('/')))
  const pages = new Map()
  const results = new Map()

  const pageOf = (internal) => {
    const file = `${internal.replace(/\$/g, '.')}.html`
    if (!pages.has(file)) pages.set(file, files.has(file) ? { file, ...readPage(file) } : null)
    return pages.get(file)
  }

  const jpoOf = (name) => {
    const internal = `${name.replace(/_mxJPO$/, '')}_mxJPO`
    if (!files.has(`${internal}.html`)) return null
    for (let c = internal; c && !api.byInternal.has(c); c = pageOf(c).parent) {
      const { methods, parent } = pageOf(c)
      const entry = { internal: c, name: c, superInternal: parent, methods: [...methods.values()].map((m) => ({ ...m, key: keyOf(m.name, m.params) })) }
      api.classes.push(entry)
      api.byInternal.set(c, entry)
      api.bySimple.set(c, [entry])
    }
    return internal
  }

  const idOf = ({ c, m }) => `${c.internal}#${m.key}`
  const detailOf = ({ c, m }) => pageOf(c.internal)?.methods.get(idKey(m.key))
  const place = (x) => (x.m.deprecated ? Infinity : detailOf(x)?.unused ? order.size : order.get(idOf(x)) ?? order.size)

  const toldIds = ({ text, receiver, method, args, open, tail }) => {
    if (calls[text] || !open) return [calls[text]]
    const same = (full) => full.args.length > args.length && args.every((arg, i) => arg === full.args.at(i < args.length - tail ? i : i - args.length))
    return told.filter((full) => full.receiver === receiver && full.method === method && same(full)).map((full) => full.id)
  }

  const methodLink = (kind, found, form) => {
    if (!found.length || new Set(found.map((x) => x.start)).size > 1) return null
    const ids = form && toldIds(form)
    const known = form ? found.filter((x) => ids.includes(idOf(x))) : found
    const candidates = known.length ? known : resolveCall(api, form)
    if (!candidates.length) return null
    const pick = candidates.reduce((a, b) => (place(b) < place(a) ? b : a))
    const detail = detailOf(pick)
    return detail && { kind, path: `${pageOf(pick.c.internal).file}#${detail.id}`, signature: detail.signature, summary: detail.summary, deprecated: detail.deprecated, forms: candidates.length > 1 || (form?.open && !known.length) ? found.length : 1 }
  }

  const callLink = (kind, text) => {
    const call = parseCall(text)
    if (!call || call.chain) return null
    return methodLink(kind, resolveName(api, call.receiver, call.method), { text, ...call })
  }

  const resolveText = (text) => {
    const [, created, name, suffix, mark, method, args] = text.match(/^(new )?([A-Za-z_$][\w$]*?)(_mxJPO)?(?:([.:])([A-Za-z_$][\w$]*))?(\(.*\))?$/s) || []
    if (!name) return null
    const jpo = (suffix || mark === ':' || !api.bySimple.has(name)) && jpoOf(name)
    if (jpo) {
      if (created) return { jpo, link: callLink('jpo', text) }
      if (method) return { jpo, link: args ? callLink('jpo', `${jpo}.${method}${args}`) : methodLink('jpo', resolveName(api, jpo, method)) }
      if (args) return null
      const page = pageOf(jpo)
      return { jpo, link: { kind: 'jpoName', path: page.file, signature: jpo + (page.parent ? ` extends ${page.parent}` : ''), summary: page.summary, forms: 1 } }
    }
    if (mark === ':') return null
    if (created || args) return { link: callLink('call', text) }
    return method && name !== 'from' ? { link: methodLink('name', resolveName(api, name, method)) } : null
  }

  return (text, jpos) => {
    const key = `${jpos} ${text}`
    if (!results.has(key)) {
      const owner = /^[A-Za-z]\w*$/.test(text) && jpos.find((jpo) => resolveName(api, jpo, text).length)
      results.set(key, resolveText(text) || (owner && { link: methodLink('jpoMethod', resolveName(api, owner, text)) }) || {})
    }
    return results.get(key)
  }
}

export const javadocLinks = (md, baseUrl) => {
  const resolve = createResolver()

  const openTag = ({ kind, path, signature, summary, deprecated, forms }) => {
    const attrs = { class: 'javadoc-link no-icon', href: encodeURI(baseUrl + path), target: '_blank', rel: 'noreferrer', 'data-kind': kind, 'data-signature': signature }
    if (summary) attrs['data-summary'] = summary
    if (forms > 1) attrs['data-forms'] = String(forms)
    if (deprecated) attrs['data-deprecated'] = 'true'
    return `<a ${Object.entries(attrs).map(([name, value]) => `${name}="${escapeAttr(value)}"`).join(' ')}>`
  }

  md.core.ruler.push('javadoc_links', (state) => {
    if (!PAGES.test(state.env.relativePath)) return
    const html = (content) => Object.assign(new state.Token('html_inline', '', 0), { content })
    let jpos = []
    let inRow = false
    state.tokens.forEach((token, index) => {
      if (token.type === 'tr_open' || token.type === 'tr_close') {
        inRow = token.type === 'tr_open'
        jpos = []
      }
      if (token.type !== 'inline' || state.tokens[index - 1].type === 'heading_open') return
      if (!inRow) jpos = []
      let depth = 0
      token.children = token.children.flatMap((child) => {
        if (child.type === 'link_open' || /^<a\b/i.test(child.content)) depth++
        if (child.type === 'link_close' || /^<\/a>/i.test(child.content)) depth--
        if (child.type !== 'code_inline') return [child]
        const found = resolve(child.content, jpos)
        if (found.jpo) jpos = [found.jpo, ...jpos]
        return found.link && !depth ? [html(openTag(found.link)), child, html('</a>')] : [child]
      })
    })
  })
}
