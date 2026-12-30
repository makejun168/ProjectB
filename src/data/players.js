export function playerRecords() {
  const names = '云帆 海盐 云朵 白露 青石 北辰 星野 林夕 风铃 松墨 远山 清泉 夏至 月白 羽衣 流萤'.split(
    ' ',
  )
  const servers = ['晨曦服', '暮色服', '星海服', '云境服']
  const levels = [32, 16, 42, 28, 51]
  return Array.from({ length: 64 }, (_, i) => {
    const server = servers[(i + Math.floor(i / names.length)) % servers.length]
    return {
      id: 'R' + (10301 + i),
      name: names[i % names.length],
      server,
      status: i % 11 === 4 ? '受限' : i % 3 === 1 ? '离线' : '在线',
      level: levels[i] ?? 10 + ((i * 17) % 71),
      works: (i * 37 + 23) % 125,
      active: '06-' + String(30 - ((i * 7) % 29)).padStart(2, '0'),
    }
  })
}
