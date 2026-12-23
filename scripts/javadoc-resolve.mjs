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
const BOOLEAN_NAME = /^(is|has|can|should|use|push|run|preserve|replace|substitute|force|recursive|unique|keep|skip|allow|ignore|hidden|get(?=[A-Z]))|(Flag|Also|Only|Off)$/
const NAMED_TYPES = { locale: 'Locale', visuals: 'Visuals', pageContext: 'PageContext', decoratedOid: 'DecoratedOid', collection: 'Collection' }
const LITERAL = /^(".*"|true|false|null|-?\d[\w.]*)$/s
const MATCH = {
  string: { string: 1 },
  bool: { bool: 1 },
  num: { num: 1 },
  array: { array: 1, list: 0.5 },
  list: { list: 1, array: 0.5 },
  context: { context: 1 },
  multi: { array: 1, list: 1 },
  single: { string: 0.5, object: 0 },
  null: { string: 0, object: 0, array: 0, list: 0, context: 0 },
}

export const erase = (type) => type.replace(/<.*>/, '').replace(/\.\.\.$/, '[]')
export const simple = (type) => erase(type).replace(/\[\]/g, '').split('.').pop()
const shortType = (type) => simple(type) + (erase(type).endsWith('[]') ? '[]' : '')
export const keyOf = (name, params) => `${name}(${params.map(erase).join(',')})`

export const splitArgs = (text) => {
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

const cutArgs = (args) => {
  const cut = args.findIndex((arg) => arg === '...' || arg === '…')
  return cut < 0 ? { args } : { args: args.filter((_, i) => i !== cut), open: true, tail: args.length - cut - 1 }
}

export const parseCall = (code) => {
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
  const rest = code.slice(i)
  if (!rest) return { receiver: head[2], method: head[3] || '<init>', ...cutArgs(splitArgs(code.slice(head[0].length, i - 1))) }
  const chained = head[1] && !head[3] && rest.match(/^\.([A-Za-z_$][\w$]*)\((.*)\)$/)
  return chained ? { receiver: head[2], method: chained[1], ...cutArgs(splitArgs(chained[2])), instance: true } : { chain: true }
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
  if (arg === 'null') return 'null'
  if (/^(true|false)$/.test(arg)) return 'bool'
  if (/^-?\d/.test(arg)) return 'num'
  if (arg.endsWith('...')) return 'array'
  if (/^(context|ctx)$/.test(arg)) return 'context'
  if (/`(true|false)`/.test(text) || BOOLEAN_NAME.test(arg)) return 'bool'
  if (/^(\w*[aA]rray|ids|\w+Ids)$/.test(arg)) return 'array'
  if (/^\w*([lL]ist|[sS]elects)$/.test(arg)) return 'list'
  if (/^\w{2,}s$/.test(arg) && !/(ss|us|is)$/.test(arg)) return 'multi'
  return 'single'
}

const argType = (api, arg) => {
  const typed = arg.match(/^\((\w+(?:\[\])?)\)|^([A-Z]\w*(?:\[\])?)\s+\w+$/)
  const created = arg.match(/^new\s+([A-Za-z_$][\w$.]*)\s*(\[\])?/)
  const factory = arg.match(/^([A-Z][\w$]*)\.(create|valueOf|newInstance|of|getInstance)\(/)
  const call = parseCall(arg)
  if (typed) return typed[1] || typed[2]
  if (created) return simple(created[1]) + (created[2] || '')
  if (factory) return factory[1]
  if (arg.endsWith('.class')) return 'Class'
  if (call) return resolveCall(api, { ...call, text: arg })?.map(({ m }) => shortType(m.returns))[0]
  return NAMED_TYPES[arg] || (RECEIVERS[arg] && simple(RECEIVERS[arg]))
}

const paramAt = ({ args, tail = 0 }, m, i) => (i < args.length - tail ? Math.min(i, m.params.length - 1) : m.params.length - args.length + i)

export const argNames = (form, m) =>
  m.params.map((_, at) => {
    const own = form.args.filter((_, i) => paramAt(form, m, i) === at)
    return own.length === 1 ? own[0] : own.find((arg) => form.doc.params[arg])
  })

const score = (api, form, m) => {
  const { params, returns } = form.doc || { params: {}, returns: '' }
  const returnHint = (returns.match(/^`([\w.<>[\], ]+)`/) || [])[1]
  let total = returnHint ? (simple(returnHint) === simple(m.returns) ? 1 : -1) : 0
  form.args.forEach((arg, i) => {
    const type = m.params[paramAt(form, m, i)]
    const text = params[arg] || ''
    const category = argCategory(arg, text)
    const varargs = type.endsWith('...')
    const names = [shortType(type), erase(type), ...(varargs ? [simple(type)] : [])]
    const hinted = argType(api, arg)
    const told = names.some((name) => text.includes('`' + name + '`')) || arg === names[0]
    if (told || names.includes(hinted)) total += told && names.includes(hinted) ? 3 : 2
    else if (hinted) total -= 1
    else total += MATCH[category][typeCategory(varargs && !['multi', 'array', 'list'].includes(category) ? type.slice(0, -3) : type)] ?? (LITERAL.test(arg) && simple(type) !== 'Object' ? -10 : -1)
  })
  return total
}

export const indexApi = (api) => {
  const byInternal = new Map(api.classes.map((c) => [c.internal, c]))
  const bySimple = new Map()
  for (const c of api.classes) {
    const name = c.name.split('.').pop()
    bySimple.set(name, [...(bySimple.get(name) || []), c])
    for (const m of c.methods) m.key = keyOf(m.name, m.params)
  }
  return { ...api, byInternal, bySimple }
}

const isVarargs = (m) => Boolean(m.params.at(-1)?.endsWith('...'))

const classesOf = (api, receiver) => api.bySimple.get(receiver) || api.classes.filter((c) => c.name === RECEIVERS[receiver])

export const resolveName = (api, receiver, method) => {
  const found = []
  for (const start of classesOf(api, receiver)) {
    for (let c = start; c; c = api.byInternal.get(c.superInternal)) {
      for (const m of c.methods) if (m.name === method && !found.some((x) => x.start === start && x.m.key === m.key)) found.push({ c, m, start })
      if (method === '<init>') break
    }
  }
  return found
}

export const resolveCall = (api, form) => {
  if (!classesOf(api, form.receiver).length) return null
  const isStatic = !RECEIVERS[form.receiver] && !form.instance && form.method !== '<init>'
  const candidates = resolveName(api, form.receiver, form.method).filter(({ m }, i, found) => {
    const rest = m.params.length - form.args.length
    const arity = (form.open ? rest > 0 : rest === 0) || (isVarargs(m) && rest <= 1 && !form.tail)
    return arity && found.findIndex((x) => x.m.key === m.key) === i
  })
  let pick = OVERRIDES[form.text] ? candidates.filter((x) => x.m.key === OVERRIDES[form.text]) : candidates
  if (pick.length > 1) pick = pick.filter((x) => x.m.mods.includes('static') === isStatic).length ? pick.filter((x) => x.m.mods.includes('static') === isStatic) : pick
  if (pick.length > 1) {
    const scores = new Map(pick.map((x) => [x, score(api, form, x.m)]))
    const best = Math.max(...scores.values())
    pick = pick.filter((x) => scores.get(x) === best)
    if (pick.length > 1 && pick.some((x) => x.c === x.start)) pick = pick.filter((x) => x.c === x.start)
    const closest = pick.filter((x) => isVarargs(x.m) === Boolean(form.open))
    if (pick.length > 1 && closest.length) pick = closest
  }
  return pick
}
