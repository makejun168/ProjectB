<script setup>
import { defineAsyncComponent, computed, onMounted, onUnmounted, ref, watchPostEffect } from 'vue'
import ApiTopic from './ApiTopic.vue'
import ArchitectureTopic from './ArchitectureTopic.vue'
import AiTopic from './AiTopic.vue'
import VueTopic from './VueTopic.vue'
import ReactTopic from './ReactTopic.vue'
import LibraryTopic from './LibraryTopic.vue'
import MiniTopic from './MiniTopic.vue'

import Trends from './Trends.vue'
import Scene from './Scene.vue'
const PlayerTable = defineAsyncComponent(() => import('./PlayerTable.vue'))

const topics = {
  architecture: ['架构与工程化', ArchitectureTopic],
  ai: ['AI 辅助研发', AiTopic],
  api: ['API 知识库', ApiTopic],
  vue: ['Vue', VueTopic],
  react: ['React', ReactTopic],
  library: ['UI 组件库', LibraryTopic],
  mini: ['微信小程序', MiniTopic],
  tables: ['数据表格', PlayerTable],
  charts: ['2D 交互', Trends],
  scene: ['3D 交互', Scene],
}
const hash = ref(location.hash)
const active = computed(() => {
  const key = hash.value.slice(1)
  return Object.hasOwn(topics, key) ? key : 'architecture'
})
const content = ref(null)
function syncHash() {
  hash.value = location.hash
}
onMounted(() => window.addEventListener('hashchange', syncHash))
onUnmounted(() => window.removeEventListener('hashchange', syncHash))
watchPostEffect(() => {
  document.title = topics[active.value][0] + ' · 前端作品集'
  const heading = content.value?.querySelector('h1')
  if (heading) {
    document.title = heading.textContent + ' · 前端作品集'
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
  }
  window.scrollTo(0, 0)
})
</script>

<template>
  <header class="wrap">
    <a class="brand" href="index.html"><span aria-hidden="true">&lt;/&gt;</span> 前端作品集</a>
    <a href="index.html#skills">← 返回技术能力</a>
  </header>
  <main ref="content" class="wrap practice">
    <nav aria-label="技术主题">
      <a
        v-for="([label], key) in topics"
        :key="key"
        :href="'#' + key"
        :aria-current="key === active ? 'page' : undefined"
        >{{ label }}</a
      >
    </nav>
    <KeepAlive include="PlayerTable">
      <component :is="topics[active][1]" />
    </KeepAlive>
  </main>
</template>
