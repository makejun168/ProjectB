<template>
  <article data-topic="vue">
    <div class="cover">
      <div>
        <h1>Vue 响应式开发</h1>
        <p>
          以资讯列表为例，页面需要同时显示当前栏目、页码和对应的卡片。把必要的状态保存下来，其余信息可以从这些状态计算得到。
        </p>
      </div>
      <img class="symbol" src="assets/vue.svg" alt="Vue" />
    </div>
    <h2>让栏目和分页保持同步</h2>
    <p>
      用 ref 保存当前栏目和页码，用 computed
      根据栏目筛选本地数据，再按页码取出当前页的记录。列表长度变化时，页数和翻页按钮的可用状态也跟着更新。
    </p>
    <h3>把切换操作放在一起</h3>
    <p>在同一个事件处理函数里切换栏目并重置页码。这样，用户从新闻末页切换到公告时，看到的是公告首页。</p>
    <pre><code>function selectCategory(category) {
    activeCategory.value = category
    currentPage.value = 1
  }</code></pre>
    <a class="next-topic" href="#react">查看 React 的数据流设计 →</a>
  </article>
</template>
