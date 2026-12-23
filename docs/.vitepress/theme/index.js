import { defineAsyncComponent, h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import HomeInfoCard from './HomeInfoCard.vue'
import './custom.css'

const JavadocTip = __JAVADOC__ ? defineAsyncComponent(() => import('./JavadocTip.vue')) : null

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'home-hero-image': () => h(HomeInfoCard),
      'layout-bottom': () => JavadocTip && h(JavadocTip),
    })
  },
}
