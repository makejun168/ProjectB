const topics = Array.from(document.querySelectorAll('[data-topic]'));
const links = document.querySelectorAll('.practice nav a');

function openTopic() {
  const topic = topics.find(item => item.dataset.topic === location.hash.slice(1)) || topics[0];
  topics.forEach(item => {
    item.hidden = item !== topic;
  });
  links.forEach(link => {
    if (link.hash === '#' + topic.dataset.topic) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  const title = topic.querySelector('h1');
  document.title = title.textContent + ' · 前端作品集';
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', openTopic);
openTopic();

function setupTable(panel) {
  const search = panel.querySelector('input');
  const server = panel.querySelector('select');
  const sort = panel.querySelector('button');
  const body = panel.querySelector('tbody');
  const rows = [...body.rows];
  let order = 1;

  function renderRows() {
    const matches = rows.filter(row =>
      row.cells[0].textContent.includes(search.value.trim()) &&
      (!server.selectedIndex || row.cells[1].textContent === server.value)
    );
    matches.sort((a, b) => order * (a.cells[2].textContent - b.cells[2].textContent));
    body.replaceChildren(...matches);
    panel.querySelector('output').textContent = matches.length ? matches.length + ' 个角色' : '没有匹配的角色';
  }

  search.addEventListener('input', renderRows);
  server.addEventListener('change', renderRows);
  sort.addEventListener('click', () => {
    order *= -1;
    sort.parentElement.setAttribute('aria-sort', order === 1 ? 'ascending' : 'descending');
    sort.textContent = order === 1 ? '等级 ↑' : '等级 ↓';
    renderRows();
  });
  renderRows();
}

function setupChart(panel) {
  const series = { 地图: [21, 38, 26, 55, 45, 68, 63], 建筑: [32, 21, 49, 40, 61, 52, 75] };
  const category = panel.querySelector('select');
  const chart = panel.querySelector('.chart');
  let selected = 0;
  const days = Array.from('一二三四五六日', (label, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '周' + label;
    button.addEventListener('click', () => {
      selected = index;
      renderChart();
    });
    chart.append(button);
    return button;
  });

  function renderChart() {
    const counts = series[category.value];
    days.forEach((button, index) => {
      button.style.setProperty('--bar', counts[index] / 80 * 100 + '%');
      button.setAttribute('aria-label', button.textContent + '，' + counts[index] + ' 件');
      button.setAttribute('aria-pressed', index === selected);
    });
    panel.querySelector('output').textContent =
      days[selected].textContent + ' · ' + category.value + '投稿 ' + counts[selected] + ' 件';
  }
  category.addEventListener('change', renderChart);
  renderChart();
}

function setupScene(panel) {
  const viewport = panel.querySelector('.viewport');
  const model = panel.querySelector('.model');
  const spacing = panel.querySelector('input');
  let pitch = 54;
  let yaw = -30;
  let drag;

  function renderScene() {
    pitch = Math.max(20, Math.min(75, pitch));
    model.style.transform = 'rotateX(' + pitch + 'deg) rotateZ(' + yaw + 'deg)';
    model.style.setProperty('--spacing', spacing.value + 'px');
  }

  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    viewport.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, pitch, yaw };
  });
  viewport.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    yaw = drag.yaw + (event.clientX - drag.x) * 0.6;
    pitch = drag.pitch - (event.clientY - drag.y) * 0.4;
    renderScene();
  });
  viewport.addEventListener('lostpointercapture', () => { drag = null; });
  viewport.addEventListener('keydown', event => {
    const steps = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] };
    if (!steps[event.key]) return;
    event.preventDefault();
    const [turn, tilt] = steps[event.key];
    yaw += turn;
    pitch += tilt;
    renderScene();
  });
  spacing.addEventListener('input', renderScene);
  panel.querySelector('button').addEventListener('click', () => {
    yaw = -30;
    pitch = 54;
    spacing.value = spacing.defaultValue;
    renderScene();
  });
  renderScene();
}

setupTable(document.querySelector('[data-topic="tables"]'));
setupChart(document.querySelector('[data-topic="charts"]'));
setupScene(document.querySelector('[data-topic="scene"]'));
