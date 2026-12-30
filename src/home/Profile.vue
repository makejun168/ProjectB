<script setup>
import Island from '../shared/Island.vue'

const motion = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover)')
function tilt(event) {
  if (!motion.matches || event.pointerType === 'touch') return
  const card = event.currentTarget
  const rect = card.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width
  const y = (event.clientY - rect.top) / rect.height
  card.style.setProperty('--tilt-x', (0.5 - y) * 8 + 'deg')
  card.style.setProperty('--tilt-y', (x - 0.5) * 10 + 'deg')
  card.style.setProperty('--light-x', x * 100 + '%')
  card.style.setProperty('--light-y', y * 100 + '%')
}
</script>

<template>
  <section class="wrap profile" id="about" aria-labelledby="profile-title">
    <h2 id="profile-title">个人介绍</h2>
    <p class="summary">
      我擅长改造大型存量项目，也能承担技术负责人的职责。在腾讯游戏《手工星球》项目的八年里，我主要负责前端开发。除了写代码，我也负责项目排期和跨团队协作，把业务中反复遇到的问题整理成工具和开发规范。
    </p>
    <div class="profile-details">
      <a @pointermove="tilt" href="skills.html#architecture">
        <img src="assets/architecture.jpg" alt="" loading="lazy" />
        <div>
          <h3>架构改造与工程化</h3>
          <p>
            我主导了 React 与 Module Federation 前端体系的落地，独立开发 UI
            组件库，搭建了从代码提交到发布的 CI/CD 流水线。
          </p>
          <span>查看架构实践 →</span>
        </div>
      </a>
      <a @pointermove="tilt" href="skills.html#ai">
        <img src="assets/knowledge.jpg" alt="" loading="lazy" />
        <div>
          <h3>ChatGPT 辅助研发</h3>
          <p>
            ChatGPT 是我日常使用最多的 AI 工具。我搭建了内部 RAG 业务知识库，将 AI
            编码融入生产研发流程，<strong>AI 编码覆盖率达到 90% 以上</strong>，缩短了业务交付周期。
          </p>
          <span>查看业务开发示例 →</span>
        </div>
      </a>
      <a @pointermove="tilt" class="island-card" href="skills.html#scene">
        <Island preview />
        <div>
          <h3>3D 场景与交互开发</h3>
          <p>
            从游戏页面到实时 3D
            场景，我把视觉设计拆解成几何结构、光影和交互。以《手工星球》主题插画为原型，用 Three.js
            搭建一座可以自由探索的浮岛。
          </p>
          <span>进入星球浮岛 →</span>
        </div>
      </a>
    </div>
  </section>
</template>
