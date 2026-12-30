<template>
  <article data-topic="react">
    <div class="cover">
      <div>
        <h1>React 组件设计</h1>
        <p>
          在 React
          中，分类导航、资讯列表和分页器需要共享同一份页面状态。组件边界可以按谁持有数据、谁展示数据来划分。
        </p>
      </div>
      <img class="symbol" src="assets/react.svg" alt="React" />
    </div>
    <h2>让父组件协调三个子组件</h2>
    <p>
      页面组件保存分类和页码，导航组件通过回调报告用户选择。列表只接收当前页的数据，分页器只接收页码、总页数和翻页回调。
    </p>
    <h3>一次更新完成栏目切换</h3>
    <pre><code>const [view, setView] = useState({ category: '新闻', page: 1 })

  function selectCategory(category) {
    setView({ category, page: 1 })
  }</code></pre>
    <p>当页面从本地数据切换为接口数据时，可以在父组件处理请求和错误。资讯卡片继续使用同一组输入。</p>
    <a class="next-topic" href="#architecture">查看 Module Federation 架构示例 →</a>
  </article>
</template>
