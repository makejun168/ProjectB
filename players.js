// Stable demo records keep paging, selection and export reproducible.
function playerRecords() {
  const names = '云帆 海盐 云朵 白露 青石 北辰 星野 林夕 风铃 松墨 远山 清泉 夏至 月白 羽衣 流萤'.split(' ');
  const servers = ['晨曦服', '暮色服', '星海服', '云境服'];
  const levels = [32, 16, 42, 28, 51];
  return Array.from({ length: 64 }, (_, i) => {
    const server = servers[(i + Math.floor(i / names.length)) % servers.length];
    return {
      id: 'R' + (10301 + i),
      name: names[i % names.length],
      server,
      status: i % 11 === 4 ? '受限' : i % 3 === 1 ? '离线' : '在线',
      level: levels[i] ?? 10 + (i * 17) % 71,
      works: (i * 37 + 23) % 125,
      active: '06-' + String(30 - (i * 7) % 29).padStart(2, '0')
    };
  });
}

function renderPlayer({ data }) {
  const identity = document.createElement('div');
  identity.className = 'identity';
  const avatar = document.createElement('span');
  avatar.textContent = data.name[0];
  avatar.style.setProperty('--hue', (data.works * 29) % 330);
  const id = document.createElement('small');
  id.textContent = data.id;
  identity.append(avatar, data.name, id);
  return identity;
}

function renderStatus({ value }) {
  const badge = document.createElement('span');
  badge.className = 'player-status';
  badge.dataset.status = value;
  badge.textContent = value;
  return badge;
}

function renderWorks({ value }) {
  const cell = document.createElement('span');
  cell.className = 'work-count';
  cell.textContent = value;
  cell.style.setProperty('--progress', value / 125 * 100 + '%');
  return cell;
}

function createPlayerGrid(panel) {
  const form = panel.querySelector('form');
  const search = form.querySelector('input');
  const [server, status] = form.querySelectorAll('select');
  const pages = panel.querySelector('.roster-pages');
  const [prev, next] = pages.querySelectorAll('button');
  const pageSize = pages.querySelector('select');
  const exportButton = panel.querySelector('.export');
  const columns = panel.querySelector('.columns');
  const fields = [
    { field: 'name', headerName: '角色 / ID', cellRenderer: renderPlayer, minWidth: 155, lockVisible: true },
    { field: 'server', headerName: '区服', minWidth: 116 },
    { field: 'level', headerName: '等级', minWidth: 102, filter: 'agNumberColumnFilter' },
    { field: 'status', headerName: '状态', cellRenderer: renderStatus, minWidth: 120 },
    { field: 'works', headerName: '作品数', cellRenderer: renderWorks, minWidth: 154, filter: 'agNumberColumnFilter' },
    { field: 'active', headerName: '最近登录', minWidth: 134 }
  ];

  function refresh({ api }) {
    if (api.isDestroyed()) return;
    const rows = [];
    api.forEachNodeAfterFilter(node => rows.push(node.data));
    const total = rows.length;
    const levels = rows.reduce((sum, row) => sum + row.level, 0);
    const values = [
      total, rows.filter(row => row.status === '在线').length,
      total ? (levels / total).toFixed(1) : '—',
      rows.reduce((sum, row) => sum + row.works, 0)
    ];
    panel.querySelectorAll('dd').forEach((item, i) => {
      item.textContent = values[i].toLocaleString('zh-CN');
    });
    const selected = api.getSelectedRows().length;
    const current = api.paginationGetCurrentPage();
    const count = api.paginationGetTotalPages();
    pages.querySelector('output').textContent = '共 ' + total + ' 条 · 已选 ' + selected + ' 条';
    pages.querySelector('span').textContent = (total ? current + 1 : 0) + ' / ' + count;
    prev.disabled = current <= 0;
    next.disabled = current + 1 >= count;
    exportButton.disabled = total === 0;
    exportButton.textContent = selected ? '导出所选 (' + selected + ')' : '导出 CSV';
  }

  const grid = agGrid.createGrid(panel.querySelector('#player-grid'), {
    theme: agGrid.themeQuartz.withParams({
      accentColor: '#3954e9', headerBackgroundColor: '#f5f7fc',
      borderColor: '#e3e7f1', foregroundColor: '#263352', fontFamily: 'inherit',
      wrapperBorder: false, wrapperBorderRadius: 0, rowHoverColor: '#f1f5ff'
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
      api.deselectAll();
      api.paginationGoToFirstPage();
    },
    onPaginationChanged: refresh,
    onSelectionChanged: refresh,
    onFirstDataRendered: refresh
  });

  for (const field of fields.filter(item => !item.lockVisible)) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.defaultChecked = true;
    input.onchange = () => grid.setColumnsVisible([field.field], input.checked);
    label.append(input, field.headerName);
    columns.querySelector('div').append(label);
  }
  document.addEventListener('click', event => {
    if (!columns.contains(event.target)) columns.open = false;
  });
  columns.onkeydown = event => {
    if (event.key === 'Escape') columns.open = false;
  };
  form.onsubmit = event => event.preventDefault();
  search.oninput = server.onchange = status.onchange = () => grid.onFilterChanged();
  form.onreset = event => {
    event.preventDefault();
    search.value = '';
    server.selectedIndex = status.selectedIndex = 0;
    columns.querySelectorAll('input').forEach(input => { input.checked = true; });
    grid.resetColumnState();
    grid.setFilterModel(null);
    grid.onFilterChanged();
    pageSize.selectedIndex = 0;
    grid.setGridOption('paginationPageSize', Number(pageSize.value));
  };
  pageSize.onchange = () => grid.setGridOption('paginationPageSize', Number(pageSize.value));
  prev.onclick = () => grid.paginationGoToPreviousPage();
  next.onclick = () => grid.paginationGoToNextPage();
  exportButton.onclick = () => grid.exportDataAsCsv({
    fileName: '角色数据.csv',
    columnKeys: grid.getAllDisplayedColumns().filter(column => column.getColDef().field),
    onlySelected: grid.getSelectedRows().length > 0,
    processCellCallback: ({ column, node, value }) =>
      column.getColId() === 'name' ? value + ' / ' + node.data.id : value
  });
}

async function openPlayerGrid(panel) {
  if (panel.dataset.loading) return;
  panel.dataset.loading = 'true';
  try {
    await Promise.all([
      loadScript('vendor/ag-grid-community/ag-grid-community.min.js'),
      loadScript('vendor/ag-grid-community/zh-CN.js')
    ]);
    createPlayerGrid(panel);
  } catch (error) {
    delete panel.dataset.loading;
    panel.querySelector('output').textContent = '表格加载失败，请重新打开数据表格。';
    console.error(error);
  }
}
