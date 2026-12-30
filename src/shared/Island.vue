<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
defineProps({ preview: Boolean })
const view = ref(null),
  spin = ref(false),
  night = ref(false),
  failed = ref(false)
let scene, observer
function toggleNight() {
  if (!scene) return
  night.value = !night.value
  scene.setNight(night.value)
}
onMounted(() => {
  observer = new IntersectionObserver(
    async ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      try {
        const { buildIsland } = await import('./islandScene.js')
        if (view.value) scene = buildIsland(view.value, (enabled) => (spin.value = enabled))
      } catch {
        failed.value = true
      }
    },
    { rootMargin: '250px' },
  )
  observer.observe(view.value)
})
onBeforeUnmount(() => {
  observer.disconnect()
  scene?.dispose()
})
</script>

<template>
  <div v-if="preview" ref="view" class="island-view" aria-hidden="true"></div>
  <div v-else class="island-showcase" :class="{ night, 'static-preview': failed }">
    <div class="island-copy">
      <small>Three.js · 实时 3D 交互</small>
      <h1>星球浮岛</h1>
      <p>拖动旋转小岛，滚轮或双指缩放。切换到夜晚，看看小屋的灯光和星空。</p>
      <div class="island-controls">
        <button type="button" data-action="night" :aria-pressed="night" @click="toggleNight">
          {{ night ? '切换白天' : '切换夜晚' }}
        </button>
        <button type="button" data-action="spin" :aria-pressed="spin" @click="scene?.setSpin(!spin)">
          {{ spin ? '暂停旋转' : '自动旋转' }}
        </button>
        <button type="button" data-action="reset" @click="scene?.reset()">复位</button>
      </div>
    </div>
    <div
      ref="view"
      class="island-view"
      tabindex="0"
      role="group"
      aria-label="三维浮岛，方向键旋转，加减键缩放"
    ></div>
  </div>
</template>
