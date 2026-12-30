<script setup>
import { ref, watch } from 'vue'
import { useChart } from './useChart.js'
import {
  times,
  palette,
  submissions,
  dates,
  sum,
  animate,
  tooltip,
  axis,
  gridLines,
} from '../data/submissions.js'
const stats = ref([]),
  output = ref('')

const week = dates.slice(-7)
const category = ref(0),
  planar = ref(true),
  hasGL = ref(false),
  spinning = ref(false)
let data = [],
  cursor = 0,
  chart
const describe = ([x, y, count]) =>
  week[x] + ' · ' + times[y] + '–' + (times[y + 1] || '24:00') + ' · ' + count + ' 件'

function select(index) {
  cursor = index
  output.value = describe(data[index])
}
function render() {
  if (!chart) return
  data = submissions
    .slice(-7)
    .flatMap(([maps, buildings], x) =>
      maps.map((count, y) => [x, y, [count + buildings[y], count, buildings[y]][category.value]]),
    )
  const peak = data.reduce((best, row) => (row[2] > best[2] ? row : best))
  stats.value = [
    ['一周投稿（件）', sum(data.map((row) => row[2]))],
    ['峰值时段', times[peak[1]]],
    ['时段最高（件）', peak[2]],
  ]
  select(data.indexOf(peak))
  const base = {
    animation: animate,
    tooltip: { ...tooltip, formatter: (params) => describe(params.value) },
    visualMap: { show: false, min: 0, max: peak[2], dimension: 2, inRange: { color: palette } },
  }
  if (planar.value) {
    chart.setOption(
      {
        ...base,
        grid: { top: 14, bottom: 36, left: 51, right: 12 },
        xAxis: { ...axis, type: 'category', data: week },
        yAxis: { ...axis, type: 'category', data: times },
        series: [
          {
            type: 'heatmap',
            data,
            itemStyle: { borderWidth: 3, borderColor: '#101a38', borderRadius: 6 },
          },
        ],
      },
      true,
    )
    return
  }
  const dimension = {
    name: '',
    type: 'category',
    axisLabel: { color: '#cddaff', fontSize: 11 },
    splitLine: gridLines,
  }
  chart.setOption(
    {
      ...base,
      xAxis3D: { ...dimension, data: week },
      yAxis3D: { ...dimension, data: times },
      zAxis3D: { ...dimension, type: 'value', splitNumber: 4 },
      grid3D: {
        boxWidth: 110,
        boxDepth: 96,
        boxHeight: 62,
        axisLine: { lineStyle: { color: '#566390' } },
        viewControl: {
          alpha: 29,
          beta: 36,
          distance: chart.getWidth() < 480 ? 246 : 190,
          minDistance: 130,
          maxDistance: 320,
          autoRotate: spinning.value,
          autoRotateSpeed: 7,
        },
        light: { main: { intensity: 1.2 }, ambient: { intensity: 0.6 } },
      },
      series: [
        {
          type: 'bar3D',
          data,
          shading: 'lambert',
          bevelSize: 0.12,
          barSize: 9,
          emphasis: { itemStyle: { color: '#ffcd79' }, label: { show: false } },
        },
      ],
    },
    true,
  )
}
function rotate() {
  spinning.value = !spinning.value
  chart.setOption({ grid3D: { viewControl: { autoRotate: spinning.value } } })
}
function reset() {
  spinning.value = false
  render()
}
watch(category, render)
watch(planar, reset)
const { plot, error } = useChart((instance, lib, gl) => {
  chart = instance
  hasGL.value = gl
  planar.value = !gl
  chart.on('click', (event) => {
    if (event.componentType === 'series') select(event.dataIndex)
  })
  if (!gl) render()
}, true)
function navigate(event) {
  if (!chart) return
  const step = { ArrowRight: 8, ArrowLeft: -8, ArrowUp: 1, ArrowDown: -1 }[event.key]
  if (!step) return
  event.preventDefault()
  const next = cursor + step
  if (next < 0 || next >= data.length || (Math.abs(step) === 1 && data[next][0] !== data[cursor][0]))
    return
  select(next)
}
</script>

<template>
  <div class="dashboard space">
    <div class="dash-heading">
      <div>
        <small>ECharts GL · 3D 交互 · 模拟数据</small>
        <h2>创作活跃时段</h2>
      </div>
      <div class="switches" role="group" aria-label="作品类别">
        <button
          v-for="(label, i) in ['全部', '地图', '建筑']"
          :key="label"
          :aria-pressed="category === i"
          @click="category = i"
        >
          {{ label }}
        </button>
      </div>
    </div>
    <div class="metrics">
      <span v-for="[name, value] in stats" :key="name"
        >{{ name }}<strong>{{ value.toLocaleString('zh-CN') }}</strong></span
      >
    </div>
    <div class="dash-tools">
      <span class="scale">低 <i></i> 高</span>
      <div class="switches" role="group" aria-label="视角">
        <button type="button" class="flatten" v-show="hasGL" @click="planar = !planar">
          {{ planar ? '立体柱图' : '平面热力图' }}
        </button>
        <button type="button" class="rotate" v-show="!planar" @click="rotate" :aria-pressed="spinning">
          自动旋转
        </button>
        <button type="button" class="reset" v-show="!planar" @click="reset">复位</button>
      </div>
    </div>
    <div
      class="plot"
      ref="plot"
      @keydown="navigate"
      tabindex="0"
      role="group"
      aria-label="分时投稿量，左右选择日期，上下选择时段"
    ></div>
    <output aria-live="polite">{{ error ? '图表加载失败，请刷新页面' : output }}</output>
  </div>
</template>
