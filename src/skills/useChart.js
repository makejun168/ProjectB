import { onMounted, onBeforeUnmount, ref } from 'vue'
export function useChart(init, spatial = false) {
  const plot = ref(null),
    error = ref(false)
  let observer, resize, chart
  onMounted(() => {
    observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        try {
          const echarts = await import('./echarts.js')
          let gl = false
          if (spatial && plot.value && document.createElement('canvas').getContext('webgl')) {
            try {
              await Promise.all([
                import('echarts-gl/lib/chart/bar3D.js'),
                import('echarts-gl/lib/component/grid3D.js'),
              ])
              gl = true
            } catch {
              gl = false
            }
          }
          if (!plot.value) return
          chart = echarts.init(plot.value)
          init(chart, echarts, gl)
          resize = new ResizeObserver(() => chart.resize())
          resize.observe(plot.value)
        } catch (e) {
          error.value = true
          console.error(e)
        }
      },
      { rootMargin: '180px' },
    )
    observer.observe(plot.value)
  })
  onBeforeUnmount(() => {
    observer.disconnect()
    resize?.disconnect()
    chart?.dispose()
  })
  return { plot, error }
}
