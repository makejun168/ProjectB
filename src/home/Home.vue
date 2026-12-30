<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import HeroBanner from './HeroBanner.vue'
import Profile from './Profile.vue'
import SkillCards from './SkillCards.vue'
import NewsDemo from './NewsDemo.vue'
import OperationsDemo from './OperationsDemo.vue'

const header = ref(null)
const sections = { about: '关于我', skills: '技术能力', work: '项目经历', resources: '项目资料' }
const active = ref('about')

function syncNavigation() {
  const offset = header.value.offsetHeight + 48
  active.value =
    Object.keys(sections)
      .filter((id) => document.getElementById(id).getBoundingClientRect().top <= offset)
      .at(-1) || 'about'
}

onMounted(() => {
  document.getElementById(location.hash.slice(1))?.scrollIntoView()
  syncNavigation()
  window.addEventListener('scroll', syncNavigation, { passive: true })
  window.addEventListener('resize', syncNavigation)
})
onUnmounted(() => {
  window.removeEventListener('scroll', syncNavigation)
  window.removeEventListener('resize', syncNavigation)
})
</script>

<template>
  <header ref="header" class="site-header">
    <a class="brand" href="#top"><span aria-hidden="true">&lt;/&gt;</span> 前端作品集</a>
    <nav aria-label="站内导航">
      <a
        v-for="(label, id) in sections"
        :key="id"
        :href="'#' + id"
        :aria-current="active === id ? 'location' : undefined"
        >{{ label }}</a
      >
    </nav>
  </header>
  <main>
    <HeroBanner />
    <Profile />
    <SkillCards />
    <section class="wrap" id="work">
      <h2>项目经历</h2>
      <article class="project">
        <img src="assets/sg-256-256.png" alt="" />
        <div>
          <h3>手工星球</h3>
          <p class="role">腾讯游戏 · 前端开发工程师</p>
        </div>
        <span class="period">2018 — 2026 · 8 年</span>
        <p class="description">
          我在《手工星球》项目中负责了八年的前端开发，参与了<a class="mini-link" href="skills.html#mini"
            >微信小程序</a
          >和<a class="mini-link" href="#operations">游戏运营后台</a
          >的开发。这是一款多人在线沙盒游戏，玩家可以和好友一起探索星球、建造家园，还能用编辑器创作自己的小游戏。
        </p>
      </article>
      <article class="project">
        <span class="sprout-mark" aria-hidden="true">沐</span>
        <div>
          <h3>沐春芽</h3>
          <p class="role">广州食为天信息技术有限公司 · 前端开发工程师</p>
        </div>
        <span class="period">2017 — 2018</span>
        <p class="description">
          参与沐春芽儿童营养健康平台的前端开发，负责业务页面搭建、交互实现和日常维护。
        </p>
      </article>
      <article id="library" aria-labelledby="library-title">
        <div class="library-copy">
          <p class="role">手工星球 · 独立设计与开发</p>
          <h3 id="library-title">爆料站 UI 组件库</h3>
          <p>
            新闻、公告和活动展示的内容不同，读者浏览资讯的方式却很相似。我把选栏目、看摘要和翻页这三个操作拆成可复用的组件，让不同栏目共用一套界面。
          </p>
          <dl>
            <dt>分类导航</dt>
            <dd>标出当前栏目，切换分类时回到第一页。</dd>
            <dt>资讯卡片</dt>
            <dd>统一封面比例、标题和发布日期的位置，点击卡片即可阅读官方原文。</dd>
            <dt>分页器</dt>
            <dd>根据条目数量计算页数，在首页和末页禁用对应的翻页按钮。</dd>
          </dl>
          <a href="https://sgxq.qq.com/web202206/news.html" target="_blank" rel="noopener"
            >访问官方爆料站 ↗</a
          >
        </div>
        <NewsDemo />
      </article>
    </section>
    <section class="wrap" id="resources">
      <h2>《手工星球》项目资料</h2>
      <div class="links">
        <a class="official" href="https://sgxq.qq.com/"
          >手工星球官网 <span>↗</span>
          <p>腾讯游戏官方主页</p></a
        >
        <a class="maps" href="https://sgxq.qq.com/web202206/news.html"
          >官方爆料站 <span>↗</span>
          <p>新闻、公告与活动</p></a
        >
        <a class="build" href="https://www.taptap.cn/app/85859/topic?os=android"
          >TapTap 官方社区 <span>↗</span>
          <p>玩家攻略与同人创作</p></a
        >
        <a class="battle" href="https://www.biligame.com/detail/?id=103251"
          >哔哩哔哩游戏中心 <span>↗</span>
          <p>游戏介绍与社区点评</p></a
        >
      </div>
      <OperationsDemo />
    </section>
  </main>
  <footer class="wrap"><span>前端作品集</span><a href="#top">返回顶部 ↑</a></footer>
</template>
