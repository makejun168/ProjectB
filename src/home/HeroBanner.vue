<script setup>
import { ref } from 'vue'

const slides = [
  {
    label: '手工星球 · 萌宠坐骑',
    src: 'assets/mounts.jpg',
    alt: '手工星球的冒险家们骑着萌宠在草地上合影',
    style: 'mounts',
  },
  {
    label: '手工星球 · 介绍视频',
    src: 'assets/video.jpg',
    alt: '多元星球，陪你造梦',
    style: 'poster',
  },
  {
    label: '手工星球 · 职业展示',
    src: 'assets/careers.jpg',
    alt: '游戏中的五大职业',
    style: 'poster',
  },
  {
    label: '星球浮岛 · 原创插画',
    src: 'assets/planet.jpg',
    alt: '原创主题插画，方块浮岛与瀑布',
    style: 'island',
  },
]
const current = ref(0)
const dialog = ref(null)
const playing = ref(false)

function advance(step) {
  current.value = (current.value + step + slides.length) % slides.length
}
function play() {
  playing.value = true
  dialog.value.showModal()
}
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <img
      v-for="(slide, index) in slides"
      :key="slide.src"
      :hidden="index !== current"
      class="backdrop"
      :class="slide.style"
      :src="slide.src"
      :alt="slide.alt"
      :fetchpriority="index === 0 ? 'high' : 'auto'"
    />
    <div class="wrap stage">
      <div class="intro">
        <p class="eyebrow" lang="en">Frontend Engineer</p>
        <h1 id="hero-title">前端开发工程师<span>.</span></h1>
        <p>十年前端开发经验，专注大型项目架构改造、<br />前端工程化与 AI 辅助研发。</p>
        <a class="button" href="#work">查看项目经历 <span aria-hidden="true">↘</span></a>
        <button class="watch" @click="play" type="button" aria-haspopup="dialog">
          <span aria-hidden="true">▶</span> 观看介绍视频
        </button>
      </div>
      <button
        class="play"
        type="button"
        aria-label="播放手工星球介绍视频"
        aria-haspopup="dialog"
        v-show="current === 1"
        @click="play"
      >
        ▶
      </button>
      <div class="controls">
        <span aria-live="polite" id="caption">{{ slides[current].label }}</span>
        <div class="dots" aria-label="选择轮播内容">
          <button
            v-for="(slide, i) in slides"
            :key="slide.src"
            type="button"
            :aria-label="slide.label"
            :aria-current="i === current || undefined"
            @click="current = i"
          ></button>
        </div>
        <button @click="advance(-1)" aria-label="上一张" type="button">←</button>
        <button @click="advance(1)" aria-label="下一张" type="button">→</button>
      </div>
    </div>
  </section>
  <dialog ref="dialog" @close="playing = false" aria-labelledby="movie-title">
    <div class="movie-header">
      <h2 id="movie-title">手工星球 · 介绍视频</h2>
      <button type="button" @click="dialog.close()" aria-label="关闭视频">×</button>
    </div>
    <iframe
      :src="playing ? 'https://v.qq.com/txp/iframe/player.html?vid=g33448b0w0c&amp;auto=1' : undefined"
      title="手工星球官方介绍视频"
      allow="autoplay; fullscreen"
    ></iframe>
    <a href="https://v.qq.com/x/page/g33448b0w0c.html" target="_blank" rel="noopener"
      >在腾讯视频打开 ↗</a
    >
  </dialog>
</template>
