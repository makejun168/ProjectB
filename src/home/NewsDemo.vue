<script setup>
import { computed, ref } from 'vue'
import news from '../data/news.json'

const categories = [...new Set(news.map((item) => item.category))]
const category = ref(categories[0])
const page = ref(1)
const pageSize = 2
const items = computed(() => news.filter((item) => item.category === category.value))
const total = computed(() => Math.ceil(items.value.length / pageSize))
const visible = computed(() => items.value.slice((page.value - 1) * pageSize, page.value * pageSize))

function select(value) {
  category.value = value
  page.value = 1
}
</script>

<template>
  <div class="news-demo" aria-label="爆料站组件演示" role="group">
    <div class="news-heading">
      <strong>精选资讯</strong>
      <div class="categories" role="group" aria-label="资讯分类">
        <button
          v-for="name in categories"
          :key="name"
          :aria-pressed="name === category"
          @click="select(name)"
        >
          {{ name }}
        </button>
      </div>
    </div>
    <div class="news-cards">
      <a
        v-for="item in visible"
        :key="item.url"
        :data-category="category"
        :href="item.url"
        target="_blank"
        rel="noopener"
      >
        <img loading="lazy" :src="item.image" alt="" />
        <span>{{ item.title }}</span>
        <time :datetime="item.date">{{ item.date }}</time>
      </a>
    </div>
    <div class="pager">
      <button :disabled="page === 1" @click="page--">上一页</button>
      <span role="status">{{ category }} · {{ page }} / {{ total }}</span>
      <button :disabled="page >= total" @click="page++">下一页</button>
    </div>
  </div>
</template>
