// The trend and the time-of-day view share the same simulated June submissions.
const submissions = Array.from({ length: 30 }, (_, day) => {
  const weekend = day % 7 >= 5 ? 1.35 : 1
  return [0, 1].map((type) => {
    const pattern = type ? [6, 2, 5, 9, 14, 19, 25, 16] : [4, 1, 3, 8, 12, 14, 22, 21]
    return pattern.map((base, slot) => {
      const wave = Math.sin(day * 1.53 + type + slot * 0.21)
      return Math.round(base * (0.67 + day / 49 + wave * 0.32) * weekend)
    })
  })
})
const dates = submissions.map((_, i) => '6/' + (i + 1))
const times = Array.from({ length: 8 }, (_, i) => String(i * 3).padStart(2, '0') + ':00')
const sum = (values) => values.reduce((a, b) => a + b, 0)
const palette = ['#4149bb', '#636eff', '#24caff', '#50f7d2', '#fff4a1']
const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
const tooltip = {
  confine: true,
  backgroundColor: '#111b39',
  borderColor: '#455683',
  textStyle: { color: '#fff' },
}
const axis = {
  axisLabel: { color: '#b7c4e8' },
  axisTick: { show: false },
  axisLine: { lineStyle: { color: '#3a4772' } },
}
const gridLines = { lineStyle: { color: '#283757' } }
export { submissions, dates, times, sum, palette, animate, tooltip, axis, gridLines }
