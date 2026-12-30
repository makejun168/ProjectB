<script setup>
import { ref } from 'vue'
import Island from '../shared/Island.vue'
import TimeChart from './TimeChart.vue'
const pitch = ref(54),
  yaw = ref(-30),
  spacing = ref(68)
let drag
function start(event) {
  if (!event.isPrimary || event.button !== 0) return
  event.currentTarget.setPointerCapture(event.pointerId)
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, pitch: pitch.value, yaw: yaw.value }
}
const clamp = (n) => Math.max(20, Math.min(75, n))
function move(event) {
  if (drag?.id !== event.pointerId) return
  yaw.value = drag.yaw + (event.clientX - drag.x) * 0.6
  pitch.value = clamp(drag.pitch - (event.clientY - drag.y) * 0.4)
}
function turn(event) {
  const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[
    event.key
  ]
  if (!step) return
  event.preventDefault()
  yaw.value += step[0]
  pitch.value = clamp(pitch.value + step[1])
}
function reset() {
  yaw.value = -30
  pitch.value = 54
  spacing.value = 68
}
</script>

<template>
  <article data-topic="scene" class="visual">
    <Island />
    <h2>从平面插画到可探索的浮岛</h2>
    <p>
      我把首页浮岛插画里的草地、岩层、树木和蓝顶小屋拆成体素，按高度逐层搭建。绕到背面，可以看到溪流从哪里出发，再沿着岛边落下。
    </p>
    <h3>让场景在浏览器里流畅运行</h3>
    <p>
      相同的方块通过实例化批量绘制。正交相机保留了插画的等距视角，切换昼夜时同步改变环境光、主光源和窗户亮度。离开画面后，场景暂停绘制。
    </p>
    <a class="next-topic" href="#charts">查看 2D 创作趋势 →</a>
    <TimeChart />
    <h2>找到一周中最活跃的三个小时</h2>
    <p>
      横轴表示 6 月 24 日至 30 日，纵深表示每天 8 个时段。每根柱子汇总 3
      小时内的投稿，越高、颜色越亮，投稿越多。拖动旋转、滚轮缩放，点击柱子或使用方向键查看具体数据。
    </p>
    <p>
      如果前排柱子挡住了视线，可以切换到平面热力图。两种视图共用同一份数据。设备无法使用 WebGL
      时，默认展示热力图。
    </p>
    <a class="next-topic" href="#charts">返回 2D 创作趋势 →</a>
    <h2>另一种 3D 交互：拆解前端架构</h2>
    <p>这个模型用 CSS 3D 展示界面、业务与数据层。拖动或使用方向键旋转，调节层间距查看各层关系。</p>
    <div class="lab">
      <div
        class="viewport"
        @pointerdown="start"
        @pointermove="move"
        @lostpointercapture="drag = null"
        @keydown="turn"
        tabindex="0"
        role="group"
        aria-label="架构模型，使用方向键旋转"
      >
        <div
          class="model"
          :style="{
            transform: 'rotateX(' + pitch + 'deg) rotateZ(' + yaw + 'deg)',
            '--spacing': spacing + 'px',
          }"
        >
          <div>界面层</div>
          <div>业务层</div>
          <div>数据层</div>
        </div>
      </div>
      <div class="filters">
        <label>层间距 <input type="range" min="12" max="98" v-model.number="spacing" /></label>
        <button type="button" @click="reset">重置视角</button>
      </div>
    </div>
    <a class="next-topic" href="#architecture">了解架构实践 →</a>
  </article>
</template>
