<template>
  <article data-topic="library">
    <div class="cover">
      <div>
        <h1>爆料站 UI 组件库</h1>
        <p>
          我独立开发了一套 UI
          组件库。这里以《手工星球》爆料站的新闻、公告和活动为例，展示一组组件如何复用在三个栏目中。
        </p>
      </div>
      <img src="assets/sg-index_bg.jpg" alt="手工星球冒险家" />
    </div>
    <h2>组件之间怎样配合？</h2>
    <table>
      <thead>
        <tr>
          <th>组件</th>
          <th>输入</th>
          <th>用户操作</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>分类导航</td>
          <td>栏目列表、当前栏目</td>
          <td>切换栏目并回到首页</td>
        </tr>
        <tr>
          <td>资讯卡片</td>
          <td>封面、标题、日期、链接</td>
          <td>打开官方原文</td>
        </tr>
        <tr>
          <td>分页器</td>
          <td>当前页、总页数</td>
          <td>前后翻页，边界处禁用按钮</td>
        </tr>
      </tbody>
    </table>
    <h3>在不同屏幕上保持可读性</h3>
    <p>
      作品集中的演示选取了 12 条官方资讯。桌面端每页两张卡片并排展示，手机端改成单列。试着在新闻第 2
      页切换到活动，观察页码和按钮状态怎样变化。
    </p>
    <a class="next-topic" href="index.html#library">打开组件交互演示 →</a>
  </article>
</template>
