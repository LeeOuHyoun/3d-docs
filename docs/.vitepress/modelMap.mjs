const BOX = { w: 134, h: 46 }
const GAP = { x: 172, y: 30 }
const LINE = 15

const escapeXml = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const parse = (source) => {
  const nodes = new Map()
  const edges = []
  for (const line of source.split(/\r?\n/).map((text) => text.trim()).filter(Boolean)) {
    const node = line.match(/^(.+?) @ (\d+),(\d+)(?:\s+(.+))?$/)
    const edge = line.match(/^(.+?) (->|~>) (.+?) : (.+)$/)
    if (node) nodes.set(node[1], { name: node[1], col: Number(node[2]) - 1, row: Number(node[3]) - 1, note: node[4] ?? '' })
    else if (edge) edges.push({ from: edge[1], dashed: edge[2] === '~>', to: edge[3], labels: edge[4].split(',').map((text) => text.trim()) })
    else throw new Error(`model: 읽을 수 없는 줄 "${line}"`)
  }
  for (const { from, to } of edges) for (const name of [from, to]) if (!nodes.has(name)) throw new Error(`model: 없는 상자 "${name}"`)
  return { nodes, edges }
}

const stack = (x, y, anchor, labels) =>
  labels.map((text, i) => ({ x, y: y - (labels.length - 1 - i) * LINE, anchor, text }))

const route = (from, to, labels, merge, bend) => {
  const mid = (box) => box.y + BOX.h / 2
  if (from.col === to.col) {
    const x = from.x + BOX.w / 2
    const [start, end] = from.row < to.row ? [from.y + BOX.h, to.y] : [from.y, to.y + BOX.h]
    return { d: `M${x} ${start}V${end}`, labels: stack(x + (bend ? -8 : 8), (start + end) / 2 + 4 + ((labels.length - 1) * LINE) / 2, bend ? 'end' : 'start', labels) }
  }
  const right = from.col < to.col
  const start = right ? from.x + BOX.w : from.x
  const end = right ? to.x : to.x + BOX.w
  const step = right ? 1 : -1
  const turn = merge ? end - step * 16 : end - step * (GAP.x - 16)
  return {
    d: from.row === to.row ? `M${start} ${mid(from)}H${end}` : `M${start} ${mid(from)}H${turn}V${mid(to)}H${end}`,
    labels: stack(merge ? (start + turn) / 2 : (turn + end) / 2, mid(merge ? from : to) - 6, 'middle', labels)
  }
}

const render = (source) => {
  const { nodes, edges } = parse(source)
  const place = (count) => Math.max(...[...nodes.values()].map((node) => node[count])) + 1
  const width = place('col') * (BOX.w + GAP.x) - GAP.x + 4
  const boxes = new Map([...nodes].map(([name, node]) => [name, { ...node, x: node.col * (BOX.w + GAP.x) + 2, y: node.row * (BOX.h + GAP.y) + 2 }]))
  const side = (from, to) => Math.sign(boxes.get(to).col - boxes.get(from).col)
  const lines = edges.map(({ from, to, dashed, labels }) => {
    const same = edges.filter((edge) => side(edge.from, edge.to) === side(from, to))
    const merge = same.filter((edge) => edge.from === from).length === 1 && same.filter((edge) => edge.to === to).length > 1
    const bend = edges.some((edge) => edge.from === from && side(edge.from, edge.to) > 0 && boxes.get(edge.to).row !== boxes.get(from).row)
    return { dashed, ...route(boxes.get(from), boxes.get(to), labels, merge, bend) }
  })
  const texts = lines.flatMap((line) => line.labels)
  const top = Math.min(0, ...texts.map(({ y }) => y - LINE))
  const height = place('row') * (BOX.h + GAP.y) - GAP.y + 4 - top
  const paths = lines.map(({ d, dashed }) => `<path class="edge${dashed ? ' dashed' : ''}" d="${d}" marker-end="url(#model-arrow)"/>`)
  const rects = [...boxes.values()].map(({ name, note, x, y }) =>
    `<rect class="node" x="${x}" y="${y}" width="${BOX.w}" height="${BOX.h}" rx="6"/>` +
    `<text class="node-name" x="${x + BOX.w / 2}" y="${y + (note ? 20 : 28)}" text-anchor="middle">${escapeXml(name)}</text>` +
    (note ? `<text class="node-note" x="${x + BOX.w / 2}" y="${y + 36}" text-anchor="middle">${escapeXml(note)}</text>` : ''))
  const names = texts.map(({ x, y, anchor, text }) => `<text class="edge-label" x="${x}" y="${y}" text-anchor="${anchor}">${escapeXml(text)}</text>`)
  return `<div class="model-map"><svg viewBox="0 ${top} ${width} ${height}" width="${width}" height="${height}" role="img">` +
    '<defs><marker id="model-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8z"/></marker></defs>' +
    paths.join('') + rects.join('') + names.join('') + '</svg></div>\n'
}

export const modelMap = (md) => {
  const fence = md.renderer.rules.fence
  md.renderer.rules.fence = (tokens, index, ...rest) =>
    tokens[index].info.trim() === 'model' ? render(tokens[index].content) : fence(tokens, index, ...rest)
}
