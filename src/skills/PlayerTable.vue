<script setup>
import { ref, shallowRef, watch, onActivated, onDeactivated, h } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import { AllCommunityModule, themeQuartz } from 'ag-grid-community'
import { AG_GRID_LOCALE_ZH_CN as gridLocale } from '@ag-grid-community/locale'
import '../styles/players.css'
import { playerRecords } from '../data/players.js'
const search = ref(''),
  server = ref(''),
  status = ref(''),
  pageSize = ref(8)
const grid = shallowRef(),
  columns = ref(null),
  stats = ref([]),
  selected = ref(0),
  current = ref(0),
  count = ref(0)
const cell = (render) => ({ props: ['params'], setup: (props) => () => render(props.params) })
const renderPlayer = cell(({ data }) =>
  h('div', { class: 'identity' }, [
    h('span', { style: { '--hue': (data.works * 29) % 330 } }, data.name[0]),
    data.name,
    h('small', data.id),
  ]),
)
const renderStatus = cell(({ value }) =>
  h('span', { class: 'player-status', 'data-status': value }, value),
)
const renderWorks = cell(({ value }) =>
  h('span', { class: 'work-count', style: { '--progress': (value / 125) * 100 + '%' } }, value),
)
const fields = [
  {
    field: 'name',
    headerName: '角色 / ID',
    cellRenderer: renderPlayer,
    minWidth: 155,
    lockVisible: true,
  },
  { field: 'server', headerName: '区服', minWidth: 116 },
  { field: 'level', headerName: '等级', minWidth: 102, filter: 'agNumberColumnFilter' },
  { field: 'status', headerName: '状态', cellRenderer: renderStatus, minWidth: 120 },
  {
    field: 'works',
    headerName: '作品数',
    cellRenderer: renderWorks,
    minWidth: 154,
    filter: 'agNumberColumnFilter',
  },
  { field: 'active', headerName: '最近登录', minWidth: 134 },
]

function refresh({ api }) {
  if (api.isDestroyed()) return
  const rows = []
  api.forEachNodeAfterFilter((node) => rows.push(node.data))
  const total = rows.length
  const levels = rows.reduce((sum, row) => sum + row.level, 0)
  stats.value = [
    total,
    rows.filter((row) => row.status === '在线').length,
    total ? (levels / total).toFixed(1) : '—',
    rows.reduce((sum, row) => sum + row.works, 0),
  ]

  selected.value = api.getSelectedRows().length
  current.value = api.paginationGetCurrentPage()
  count.value = api.paginationGetTotalPages()
}
const options = {
  onGridReady: ({ api }) => (grid.value = api),
  theme: themeQuartz.withParams({
    accentColor: '#3954e9',
    headerBackgroundColor: '#f5f7fc',
    borderColor: '#e3e7f1',
    foregroundColor: '#263352',
    fontFamily: 'inherit',
    wrapperBorder: false,
    wrapperBorderRadius: 0,
    rowHoverColor: '#f1f5ff',
  }),
  localeText: gridLocale,
  rowData: playerRecords(),
  getRowId: ({ data }) => data.id,
  columnDefs: fields,
  defaultColDef: { sortable: true, resizable: true, filter: true, flex: 1 },
  rowSelection: { mode: 'multiRow', selectAll: 'currentPage' },
  rowHeight: 58,
  headerHeight: 46,
  pagination: true,
  paginationPageSize: Number(pageSize.value),
  suppressPaginationPanel: true,
  suppressDragLeaveHidesColumns: true,
  domLayout: 'autoHeight',
  isExternalFilterPresent: () => Boolean(search.value.trim() || status.value || server.value),
  doesExternalFilterPass: ({ data }) =>
    (!server.value || data.server === server.value) &&
    (!status.value || data.status === status.value) &&
    (data.name + ' ' + data.id).toLowerCase().includes(search.value.trim().toLowerCase()),
  onFilterChanged: ({ api }) => {
    api.deselectAll()
    api.paginationGoToFirstPage()
  },
  onPaginationChanged: refresh,
  onSelectionChanged: refresh,
  onFirstDataRendered: refresh,
}
const optional = fields.filter((f) => !f.lockVisible)
const visible = ref(optional.map((f) => f.field))
watch([search, server, status], () => grid.value?.onFilterChanged())
watch(pageSize, (size) => grid.value?.setGridOption('paginationPageSize', size))
function reset() {
  search.value = server.value = status.value = ''
  visible.value = optional.map((f) => f.field)
  grid.value.resetColumnState()
  grid.value.setFilterModel(null)
  grid.value.onFilterChanged()
  pageSize.value = 8
}
function close(event) {
  if (columns.value && !columns.value.contains(event.target)) columns.value.open = false
}
const heading = ref(null)
onActivated(() => {
  document.addEventListener('click', close)
  document.title = heading.value.textContent + ' · 前端作品集'
  heading.value.focus({ preventScroll: true })
})
onDeactivated(() => document.removeEventListener('click', close))
function download() {
  grid.value.exportDataAsCsv({
    fileName: '角色数据.csv',
    columnKeys: grid.value.getAllDisplayedColumns().filter((column) => column.getColDef().field),
    onlySelected: grid.value.getSelectedRows().length > 0,
    processCellCallback: ({ column, node, value }) =>
      column.getColId() === 'name' ? value + ' / ' + node.data.id : value,
  })
}
</script>

<template>
  <article data-topic="tables" class="players">
    <div class="roster-heading">
      <div>
        <h1 ref="heading" tabindex="-1">游戏角色管理</h1>
        <p>AG Grid Community · 模拟运营数据</p>
      </div>
      <button class="export" type="button" :disabled="!stats[0]" @click="download">
        {{ selected ? '导出所选 (' + selected + ')' : '导出 CSV' }}
      </button>
    </div>
    <dl class="roster-stats" aria-label="筛选结果统计">
      <div v-for="(label, i) in ['匹配角色', '当前在线', '平均等级', '创作总量']" :key="label">
        <dt>{{ label }}</dt>
        <dd>{{ stats[i]?.toLocaleString('zh-CN') ?? '—' }}</dd>
      </div>
    </dl>
    <div class="roster-panel">
      <form class="roster-tools" role="search" @submit.prevent @reset.prevent="reset">
        <input type="search" v-model="search" aria-label="角色名或 ID" placeholder="搜索角色名或 ID" />
        <select v-model="server" aria-label="区服">
          <option value="">全部区服</option>
          <option>晨曦服</option>
          <option>暮色服</option>
          <option>星海服</option>
          <option>云境服</option>
        </select>
        <select v-model="status" aria-label="状态">
          <option value="">全部状态</option>
          <option>在线</option>
          <option>离线</option>
          <option>受限</option>
        </select>
        <button type="reset">重置</button>
        <details ref="columns" @keydown.esc="columns.open = false" class="columns">
          <summary>显示列</summary>
          <div>
            <label v-for="item in optional" :key="item.field"
              ><input
                type="checkbox"
                v-model="visible"
                :value="item.field"
                @change="grid.setColumnsVisible([item.field], $event.target.checked)"
              />{{ item.headerName }}</label
            >
          </div>
        </details>
      </form>
      <AgGridVue
        :modules="[AllCommunityModule]"
        id="player-grid"
        aria-label="游戏角色列表"
        :grid-options="options"
      />
      <div class="roster-pages">
        <output aria-live="polite">共 {{ stats[0] ?? 0 }} 条 · 已选 {{ selected }} 条</output>
        <select v-model.number="pageSize" aria-label="每页行数">
          <option value="8">8 条 / 页</option>
          <option value="16">16 条 / 页</option>
          <option value="32">32 条 / 页</option>
        </select>
        <div>
          <button
            type="button"
            aria-label="上一页"
            :disabled="!current"
            @click="grid.paginationGoToPreviousPage()"
          >
            ‹
          </button>
          <span>{{ stats[0] ? current + 1 : 0 }} / {{ count }}</span>
          <button
            type="button"
            aria-label="下一页"
            :disabled="current + 1 >= count"
            @click="grid.paginationGoToNextPage()"
          >
            ›
          </button>
        </div>
      </div>
    </div>
    <p class="roster-help">
      点击列名排序，按住 Shift
      可组合排序。拖动列标题调整顺序，拖动列边界调整宽度。勾选角色后可导出所选记录，未勾选时导出全部筛选结果。
    </p>
    <a class="next-topic" href="index.html#operations">查看游戏运营后台 →</a>
  </article>
</template>
