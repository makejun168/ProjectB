<script setup>
import { ref, reactive, watch } from 'vue'
import { useChart } from './useChart.js'
import { submissions, dates, sum, animate, tooltip, axis, gridLines } from '../data/submissions.js'
const stats = ref([]),
  output = ref('')

const state = reactive({ days: 14, isBar: false, active: [true, true] })
const legend = ['地图', '建筑']
const colors = ['#8590ff', '#48ebce']
const totals = submissions.map((day) => day.map(sum))
let selected = 29,
  chart,
  echarts
function toggle(i) {
  state.active[i] = !state.active[i]
  if (!state.active.some(Boolean)) state.active.fill(true)
}
function selectDate(index) {
  if (!chart) return
  const { days, active } = state
  selected = Math.max(30 - days, Math.min(29, index))
  output.value = [
    dates[selected],
    ...legend.flatMap((name, i) => (active[i] ? [name + ' ' + totals[selected][i] + ' 件'] : [])),
  ].join('　·　')
  chart.dispatchAction({ type: 'showTip', seriesIndex: 0, dataIndex: selected - (30 - days) })
}
function render() {
  if (!chart) return
  const { days, active, isBar } = state
  const values = totals.slice(-days).map((day) => sum(day.filter((_, i) => active[i])))
  const peak = Math.max(...values)
  stats.value = [
    ['总投稿量（件）', sum(values)],
    ['日均投稿（件）', Math.round(sum(values) / days)],
    ['峰值日期', dates[30 - days + values.indexOf(peak)]],
  ]
  const series = legend.flatMap((button, i) => {
    if (!active[i]) return []
    const color = colors[i]
    return [
      {
        name: button,
        type: isBar ? 'bar' : 'line',
        data: totals.slice(-days).map((pair) => pair[i]),
        smooth: 0.35,
        symbol: 'circle',
        symbolSize: 7,
        showSymbol: days <= 14,
        barMaxWidth: 42,
        lineStyle: { width: 3, shadowColor: color, shadowBlur: 9 },
        itemStyle: { color, borderRadius: [5, 5, 0, 0] },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: color + 'aa' },
            { offset: 1, color: color + '05' },
          ]),
        },
      },
    ]
  })
  chart.setOption(
    {
      animation: animate,
      animationDuration: 500,
      grid: { top: 25, bottom: 35, left: 42, right: 20 },
      tooltip: { ...tooltip, trigger: 'axis', axisPointer: { type: isBar ? 'shadow' : 'line' } },
      xAxis: { ...axis, type: 'category', data: dates.slice(-days), boundaryGap: isBar },
      yAxis: { ...axis, type: 'value', splitLine: gridLines },
      series,
    },
    true,
  )
  selectDate(selected)
  chart.dispatchAction({ type: 'hideTip' })
}
watch(state, render)
const { plot, error } = useChart((instance, lib) => {
  chart = instance
  echarts = lib
  render()
  chart.getZr().on('click', (event) => {
    const point = [event.offsetX, event.offsetY]
    if (!chart.containPixel({ gridIndex: 0 }, point)) return
    const index = chart.convertFromPixel({ xAxisIndex: 0 }, point[0])
    if (Number.isFinite(index)) selectDate(30 - state.days + Math.round(index))
  })
})
function navigate(event) {
  if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault()
    selectDate(selected + (event.key === 'ArrowLeft' ? -1 : 1))
  }
}
</script>

<template>
  <article data-topic="charts" class="visual">
    <div class="dashboard">
      <div class="dash-heading">
        <div>
          <small>Apache ECharts · 2D 交互 · 模拟数据</small>
          <h1>玩家创作趋势</h1>
        </div>
        <div class="switches" role="group" aria-label="统计周期">
          <button
            v-for="n in [7, 14, 30]"
            :key="n"
            :data-days="n"
            :aria-pressed="state.days === n"
            @click="state.days = n"
          >
            {{ n }} 天
          </button>
        </div>
      </div>
      <div class="metrics">
        <span v-for="[name, value] in stats" :key="name"
          >{{ name }}<strong>{{ value.toLocaleString('zh-CN') }}</strong></span
        >
      </div>
      <div class="dash-tools">
        <div class="legend" role="group" aria-label="显示投稿类型">
          <button
            v-for="(label, i) in legend"
            :key="label"
            :aria-pressed="state.active[i]"
            @click="toggle(i)"
          >
            {{ label }}
          </button>
        </div>
        <div class="switches" role="group" aria-label="图表类型">
          <button :aria-pressed="!state.isBar" @click="state.isBar = false">趋势线</button
          ><button :aria-pressed="state.isBar" @click="state.isBar = true">柱状图</button>
        </div>
      </div>
      <div
        class="plot"
        ref="plot"
        @keydown="navigate"
        tabindex="0"
        role="group"
        aria-label="每日投稿量，使用左右方向键选择日期"
      ></div>
      <output aria-live="polite">{{ error ? '图表加载失败，请刷新页面' : output }}</output>
    </div>
    <h2>周末的投稿增长来自哪里？</h2>
    <p>
      切换到 7
      天视图，点击图例单独查看地图或建筑。趋势线适合观察变化方向，分组柱状图更容易比较同一天两类作品的差距。点击图表或使用左右方向键可以逐日查看件数。
    </p>
    <h3>从日期追到时段</h3>
    <p>
      统计卡片随时间范围和作品类型同步更新。这里以 6 月 30 日为模拟周期的最后一天，将每天 8
      个时段的投稿数相加。浮岛下方的 3D 图表展示了最后一周的分时数据。
    </p>
    <a class="next-topic" href="#scene">探索浮岛与 3D 投稿时段 →</a>
  </article>
</template>
