<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'

const SELECTOR = '.javadoc-link'
const DELAY = 180
const GAP = 8

const route = useRoute()
const box = ref(null)
const tip = ref(null)
const position = ref({})
let target = null
let timer = 0

const show = async () => {
  const { signature, summary, forms, deprecated } = target.dataset
  position.value = { visibility: 'hidden' }
  tip.value = { signature, summary, forms, deprecated }
  await nextTick()
  if (!target || !box.value) return
  const link = target.getBoundingClientRect()
  const { offsetWidth, offsetHeight } = box.value
  const below = link.bottom + GAP
  const top = below + offsetHeight + GAP > window.innerHeight ? link.top - GAP - offsetHeight : below
  const left = Math.min(target.getClientRects()[0].left, document.documentElement.clientWidth - offsetWidth - GAP)
  position.value = { top: `${Math.max(GAP, top)}px`, left: `${Math.max(GAP, left)}px` }
}

const hide = () => {
  clearTimeout(timer)
  target = null
  tip.value = null
}

const schedule = (link) => {
  hide()
  target = link
  timer = setTimeout(show, DELAY)
}

const onOver = (event) => {
  const link = event.target.closest(SELECTOR)
  if (link && link !== target) schedule(link)
}

const onOut = (event) => {
  if (target?.contains(event.target) && !target.contains(event.relatedTarget)) hide()
}

const onFocus = (event) => {
  if (event.target.matches(`${SELECTOR}:focus-visible`)) schedule(event.target)
}

const onScroll = () => {
  if (tip.value) hide()
  else if (target) schedule(target)
}

const onKey = (event) => {
  if (event.key === 'Escape') hide()
}

watch(() => route.path, hide)

const LISTENERS = { mouseover: onOver, mouseout: onOut, focusin: onFocus, focusout: hide, scroll: onScroll, click: hide, keydown: onKey }

onMounted(() => {
  Object.entries(LISTENERS).forEach(([name, handler]) => document.addEventListener(name, handler, true))
})

onBeforeUnmount(() => {
  hide()
  Object.entries(LISTENERS).forEach(([name, handler]) => document.removeEventListener(name, handler, true))
})
</script>

<template>
  <div v-if="tip" ref="box" class="javadoc-tip" role="tooltip" :style="position">
    <code class="javadoc-tip-signature">{{ tip.signature }}</code>
    <p v-if="tip.summary">{{ tip.summary }}</p>
    <p v-if="tip.deprecated || tip.forms" class="javadoc-tip-marks">
      <span v-if="tip.deprecated" class="javadoc-tip-deprecated">폐기</span>
      <span v-if="tip.forms">형태 {{ tip.forms }}개</span>
    </p>
  </div>
</template>

<style>
.vp-doc a.javadoc-link {
  text-decoration: underline dotted 1px var(--vp-c-text-3);
  text-underline-offset: 3px;
}

.vp-doc a.javadoc-link > code {
  color: var(--vp-code-color);
}

.vp-doc a.javadoc-link:hover,
.vp-doc a.javadoc-link:focus-visible {
  text-decoration: underline solid 1px var(--vp-c-brand-2);
}

.vp-doc a.javadoc-link:hover > code,
.vp-doc a.javadoc-link:focus-visible > code {
  color: var(--vp-c-brand-2);
}

.javadoc-tip {
  position: fixed;
  z-index: 100;
  width: max-content;
  max-width: min(560px, calc(100vw - 16px));
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-elv);
  box-shadow: var(--vp-shadow-3);
  font-size: 13px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  overflow-wrap: anywhere;
  pointer-events: none;
}

.javadoc-tip-signature {
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
}

.javadoc-tip p {
  margin: 6px 0 0;
}

.javadoc-tip-marks {
  display: flex;
  gap: 8px;
  font-size: 12px;
}

.javadoc-tip-deprecated {
  color: var(--vp-c-danger-1);
}
</style>
